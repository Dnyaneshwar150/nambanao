"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  businessBasicsSchema,
  createBusinessSchema,
  indianPhoneSchema,
  OTP_LENGTH,
  toOwnerPhone,
  type BusinessResponse,
  type CatalogueResponse,
  type CreateBusinessInput,
} from "@repo/shared";
import { ArrowLeft, CheckCircle2, ChevronDown, Lock, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { postBusiness } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { categoriesIn, findCategory, findCity } from "@/lib/catalogue";

type FormValues = Record<keyof CreateBusinessInput, string>;
type FieldErrors = Partial<Record<keyof FormValues | "ownerPhone" | "code", string>>;

// Fields asked in step 1; every other Business field is step 2.
const BASICS_FIELDS: ReadonlySet<string> = new Set([...Object.keys(businessBasicsSchema.shape), "ownerPhone", "code"]);

// How long "Resend code" waits. Client-side only; the API rate-limits per IP.
const RESEND_COOLDOWN_SECONDS = 30;

// Awaits a Better Auth client call and returns its error message, or undefined on success.
async function authErrorOf(call: Promise<{ error: { message?: string } | null }>): Promise<string | undefined> {
  try {
    const { error } = await call;
    return error ? error.message || "Something went wrong. Please try again." : undefined;
  } catch {
    return "Couldn't reach the server. Please try again.";
  }
}

// Field errors keyed by field name from a failed Zod parse.
function issuesToErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  return Object.fromEntries(issues.map((i) => [i.path[0], i.message]));
}

const INPUT =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive read-only:bg-muted read-only:text-muted-foreground";

const PRIMARY_BUTTON =
  "h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-60";

const GHOST_BUTTON =
  "inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

// One labelled form row with its error message underneath.
function Field({ label, error, children, optional }: { label: string; error?: string; children: ReactNode; optional?: boolean }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </span>
      {children}
      {error && <span className="text-xs text-destructive">{error}</span>}
    </label>
  );
}

// A native <select> styled like the inputs, with a chevron.
function SelectInput({ invalid, ...props }: React.ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select {...props} aria-invalid={invalid || undefined} className={`${INPUT} appearance-none pr-9`} />
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

// A 10-digit phone input with a fixed +91 prefix.
function PhoneInput({ invalid, ...props }: React.ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <div className="relative flex-1">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">+91</span>
      <input {...props} aria-invalid={invalid || undefined} className={`${INPUT} pl-12`} type="tel" inputMode="numeric" maxLength={10} placeholder="9876543210" />
    </div>
  );
}

// "Resend code" link that counts down to `availableAt` (ms timestamp) before it can be pressed.
function ResendCode({ availableAt, busy, onResend }: { availableAt: number; busy: boolean; onResend: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (now >= availableAt) return;
    const timer = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [now, availableAt]);

  const wait = Math.ceil((availableAt - now) / 1000);
  return wait > 0 ? (
    <span className="text-sm text-muted-foreground tabular-nums">Resend code in {wait}s</span>
  ) : (
    <button type="button" disabled={busy} onClick={onResend} className="text-sm font-semibold text-primary hover:underline disabled:opacity-60">
      Resend code
    </button>
  );
}

// The "Claim rank" modal, in two steps, saving nothing until the final submit.
// Step 1 ("basics") asks the Business name, City, Category and the Owner Phone. "Verify" texts an
// OTP and shows the code input in place; continuing checks the code with Better Auth, which logs
// the Owner in (signing them up the first time), and moves on. An Owner who already has a session
// sees their Owner Phone locked and goes straight to step 2.
// Step 2 ("details") asks the address, Locality, pincode, Contact Phone and the optional website
// and description, then POSTs the Business with the session cookie. Back keeps every value.
// `initial` pre-fills what the claim bar already knows (name, City, Category); `bid` is shown for
// context only, since bidding isn't built yet. The Category dropdown offers the selected City's
// City Categories; switching City clears a Category the new City doesn't have.
export function ClaimBusinessDialog({
  catalogue,
  open,
  onOpenChange,
  initial,
  bid,
}: {
  catalogue: CatalogueResponse;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: Pick<FormValues, "name" | "citySlug" | "categorySlug">;
  bid: string;
}) {
  const [values, setValues] = useState<FormValues>(() => ({
    ...initial,
    addressLine: "",
    locality: "",
    pincode: "",
    contactPhone: "",
    website: "",
    description: "",
  }));
  const [ownerPhone, setOwnerPhone] = useState("");
  // 10-digit Owner Phone of the current session, if any.
  const [loggedInPhone, setLoggedInPhone] = useState<string>();
  // Whether the session check on open has finished. Until then the Owner Phone can't be typed or
  // verified, so a logged-in Owner is never texted a code.
  const [sessionChecked, setSessionChecked] = useState(false);
  // The Owner Phone the last code was texted to; the code input shows while it matches.
  const [codeSentTo, setCodeSentTo] = useState<string>();
  const [code, setCode] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<BusinessResponse>();
  const [step, setStep] = useState<"basics" | "details">("basics");

  // On open, pick up an existing session so a logged-in Owner skips the OTP.
  useEffect(() => {
    if (!open) return;
    authClient
      .getSession()
      .then(({ data }) => {
        const phone = data?.user.phoneNumber?.slice(3);
        setLoggedInPhone(phone);
        if (phone) setOwnerPhone(phone);
      })
      .catch(() => {})
      .finally(() => setSessionChecked(true));
  }, [open]);

  const set = (field: keyof FormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));
  const invalid = (field: keyof FieldErrors) => (errors[field] ? true : undefined);
  const categories = categoriesIn(catalogue, values.citySlug);
  const verified = loggedInPhone !== undefined && loggedInPhone === ownerPhone;
  const codeSent = !verified && codeSentTo !== undefined && codeSentTo === ownerPhone;

  function onCityChange(e: { target: { value: string } }) {
    const citySlug = e.target.value;
    setValues((v) => {
      const kept = categoriesIn(catalogue, citySlug).some((c) => c.slug === v.categorySlug);
      return { ...v, citySlug, categorySlug: kept ? v.categorySlug : "" };
    });
  }

  // The Owner Phone as typed, or undefined after showing its field error.
  function parseOwnerPhone(): string | undefined {
    const parsed = indianPhoneSchema.safeParse(ownerPhone);
    if (parsed.success) return parsed.data;
    setErrors((e) => ({ ...e, ownerPhone: parsed.error.issues[0]?.message }));
  }

  // Texts a code to `phone` and shows the code input. Errors land on the Owner Phone field, or
  // under the code input on a resend.
  async function requestCode(phone: string) {
    setSubmitting(true);
    const error = await authErrorOf(authClient.phoneNumber.sendOtp({ phoneNumber: toOwnerPhone(phone) }));
    setSubmitting(false);

    if (error) return setErrors((e) => ({ ...e, [codeSent ? "code" : "ownerPhone"]: error }));
    setErrors((e) => ({ ...e, ownerPhone: undefined, code: undefined }));
    setCodeSentTo(phone);
    setCode("");
    setResendAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
  }

  // "Verify" next to the Owner Phone: checks the number, then texts a code.
  async function onVerify() {
    const phone = parseOwnerPhone();
    if (phone) await requestCode(phone);
  }

  // Step 1 submit: validates the basics, then moves to step 2 once the Owner Phone is proved,
  // texting a code first if none was sent, or checking the entered one.
  async function onSubmitBasics(e: React.FormEvent) {
    e.preventDefault();
    const basics = businessBasicsSchema.safeParse(values);
    setErrors(basics.success ? {} : issuesToErrors(basics.error.issues));
    const phone = parseOwnerPhone();
    if (!basics.success || !phone) return;

    if (verified) return setStep("details");
    if (!codeSent) return requestCode(phone);
    if (code.length !== OTP_LENGTH) return setErrors({ code: `Enter the ${OTP_LENGTH}-digit code` });

    setSubmitting(true);
    const error = await authErrorOf(authClient.phoneNumber.verify({ phoneNumber: toOwnerPhone(phone), code }));
    setSubmitting(false);

    if (error) return setErrors({ code: error });
    setLoggedInPhone(phone);
    setStep("details");
  }

  // Step 2 submit: validates every field and POSTs the Business as the logged-in Owner. Errors on
  // step-1 fields send the Owner back there; a 401 (session gone) forgets the login so they
  // verify again.
  async function onSubmitDetails(e: React.FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const parsed = createBusinessSchema.safeParse(values);
    if (!parsed.success) return showErrors(issuesToErrors(parsed.error.issues));

    setSubmitting(true);
    const result = await postBusiness(parsed.data);
    setSubmitting(false);

    if (result.ok) return setCreated(result.data);
    const fieldErrors: FieldErrors = Object.fromEntries(
      result.details.filter((d) => d.field).map((d) => [d.field, d.message]),
    );
    if (result.status === 401) {
      setLoggedInPhone(undefined);
      setCodeSentTo(undefined);
      fieldErrors.ownerPhone = "Verify your mobile number again";
    }
    if (Object.keys(fieldErrors).length === 0) setFormError(result.message);
    showErrors(fieldErrors);
  }

  // Shows field errors, returning to step 1 when any belongs there.
  function showErrors(fieldErrors: FieldErrors) {
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).some((field) => BASICS_FIELDS.has(field))) setStep("basics");
  }

  const cityName = created && findCity(catalogue, created.citySlug)?.name;
  const categoryName = created && findCategory(catalogue, created.categorySlug)?.name;

  return (
    <Dialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl transition-all duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-4">
            <div>
              <Dialog.Title className="text-xl font-semibold tracking-tight">
                {created ? "You're listed!" : "Claim your rank"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {created ? (
                  "Your Business is saved. Bidding for a Position comes next."
                ) : (
                  <>
                    Step {step === "basics" ? 1 : 2} of 2 · Bid: <span className="font-semibold text-primary">{bid}</span>
                  </>
                )}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          {created ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <CheckCircle2 className="size-12 text-live" />
              <p className="text-lg font-semibold">{created.name}</p>
              <p className="text-sm text-muted-foreground">
                {created.locality} · {categoryName} in {cityName}
              </p>
              <Dialog.Close className={`mt-4 ${PRIMARY_BUTTON}`}>Done</Dialog.Close>
            </div>
          ) : step === "basics" ? (
            <form onSubmit={onSubmitBasics} noValidate className="flex min-h-0 flex-col">
              <div className="grid gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Business name" error={errors.name}>
                    <input className={INPUT} value={values.name} onChange={set("name")} aria-invalid={invalid("name")} placeholder="e.g. Brew & Bean" />
                  </Field>
                </div>
                <Field label="City" error={errors.citySlug}>
                  <SelectInput value={values.citySlug} onChange={onCityChange} invalid={invalid("citySlug")}>
                    <option value="" disabled>Choose a city</option>
                    {catalogue.cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </SelectInput>
                </Field>
                <Field label="Category" error={errors.categorySlug}>
                  <SelectInput value={values.categorySlug} onChange={set("categorySlug")} invalid={invalid("categorySlug")}>
                    <option value="" disabled>Choose a category</option>
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </SelectInput>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Your mobile (for login)" error={errors.ownerPhone}>
                    <div className="flex gap-2">
                      <PhoneInput
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        invalid={invalid("ownerPhone")}
                        readOnly={verified || !sessionChecked}
                        autoComplete="tel-national"
                      />
                      {!verified && (
                        <button
                          type="button"
                          onClick={onVerify}
                          disabled={submitting || codeSent || !sessionChecked}
                          className="h-11 shrink-0 rounded-xl border border-input px-4 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-60"
                        >
                          {codeSent ? "Code sent" : "Verify"}
                        </button>
                      )}
                    </div>
                    {verified && (
                      <span className="inline-flex items-center gap-1 text-xs text-live">
                        <Lock className="size-3.5" /> Verified · logged in
                      </span>
                    )}
                  </Field>
                </div>
                {codeSent && (
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <Field label={`Code texted to +91 ${codeSentTo}`} error={errors.code}>
                      <input
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
                        aria-invalid={invalid("code")}
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        autoFocus
                        maxLength={OTP_LENGTH}
                        placeholder={"•".repeat(OTP_LENGTH)}
                        className={`${INPUT} max-w-48 text-center text-lg font-semibold tracking-[0.4em] tabular-nums`}
                      />
                    </Field>
                    <ResendCode availableAt={resendAt} busy={submitting} onResend={() => requestCode(codeSentTo!)} />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
                <Dialog.Close className={GHOST_BUTTON}>Cancel</Dialog.Close>
                <button type="submit" disabled={submitting || !sessionChecked} className={PRIMARY_BUTTON}>
                  {submitting ? "Please wait…" : verified ? "Continue" : codeSent ? "Verify & continue" : "Send code"}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={onSubmitDetails} noValidate className="flex min-h-0 flex-col">
              <div className="grid gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Address" error={errors.addressLine}>
                    <input className={INPUT} value={values.addressLine} onChange={set("addressLine")} aria-invalid={invalid("addressLine")} placeholder="Shop no., building, street" autoFocus />
                  </Field>
                </div>
                <Field label="Locality" error={errors.locality}>
                  <input className={INPUT} value={values.locality} onChange={set("locality")} aria-invalid={invalid("locality")} placeholder="e.g. Koregaon Park" />
                </Field>
                <Field label="Pincode" error={errors.pincode}>
                  <input className={INPUT} value={values.pincode} onChange={set("pincode")} aria-invalid={invalid("pincode")} inputMode="numeric" maxLength={6} placeholder="411001" />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Contact phone (for customers)" error={errors.contactPhone}>
                    <PhoneInput value={values.contactPhone} onChange={set("contactPhone")} invalid={invalid("contactPhone")} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Website" error={errors.website} optional>
                    <input className={INPUT} value={values.website} onChange={set("website")} aria-invalid={invalid("website")} type="url" inputMode="url" autoComplete="url" placeholder="brewbean.in" />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Description" error={errors.description} optional>
                    <textarea className={`${INPUT} h-24 resize-none py-2.5`} value={values.description} onChange={set("description")} aria-invalid={invalid("description")} placeholder="What makes your Business worth a visit?" />
                  </Field>
                </div>
                {formError && <p className="text-sm text-destructive sm:col-span-2">{formError}</p>}
              </div>

              <div className="flex justify-between gap-2 border-t border-border px-6 py-4">
                <button type="button" onClick={() => setStep("basics")} className={GHOST_BUTTON}>
                  <ArrowLeft className="size-4" /> Back
                </button>
                <button type="submit" disabled={submitting} className={PRIMARY_BUTTON}>
                  {submitting ? "Please wait…" : "Claim rank"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
