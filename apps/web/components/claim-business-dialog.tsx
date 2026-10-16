"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  createBusinessSchema,
  indianPhoneSchema,
  OTP_LENGTH,
  toOwnerPhone,
  type BusinessResponse,
  type CatalogueResponse,
  type CreateBusinessInput,
} from "@repo/shared";
import { ArrowLeft, CheckCircle2, ChevronDown, ShieldCheck, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { postBusiness } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { categoriesIn, findCategory, findCity } from "@/lib/catalogue";

type FormValues = Record<keyof CreateBusinessInput, string>;
type FieldErrors = Partial<Record<keyof FormValues | "ownerPhone", string>>;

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

const INPUT =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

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

// The "Claim rank" modal, in two steps. "details" collects the Owner Phone and every Business
// field (including its Contact Phone) and validates with the shared schemas; continuing texts an
// OTP to the Owner Phone. "otp" verifies the code with Better Auth, which logs the Owner in
// (signing them up the first time), then POSTs the Business with the session cookie. When the
// Owner Phone is already logged in, from earlier in the dialog or a previous visit, the OTP step
// is skipped.
// `initial` pre-fills what the claim bar already knows (name, City, Category); `bid` is shown for
// context only, since bidding isn't built yet. The City dropdown offers the catalogue's Cities
// and the Category dropdown the selected City's available Categories; switching City clears a
// Category the new City doesn't have.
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
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<BusinessResponse>();
  const [step, setStep] = useState<"details" | "otp">("details");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string>();
  const [resendAt, setResendAt] = useState(0);

  // On open, pick up an existing session so a logged-in Owner skips the OTP.
  useEffect(() => {
    if (!open) return;
    authClient
      .getSession()
      .then(({ data }) => {
        const phone = data?.user.phoneNumber?.slice(3);
        setLoggedInPhone(phone);
        if (phone) setOwnerPhone((current) => current || phone);
      })
      .catch(() => {});
  }, [open]);

  const set = (field: keyof FormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));
  const invalid = (field: keyof FieldErrors) => (errors[field] ? true : undefined);
  const categories = categoriesIn(catalogue, values.citySlug);
  const verified = loggedInPhone !== undefined && loggedInPhone === ownerPhone;

  function onCityChange(e: { target: { value: string } }) {
    const citySlug = e.target.value;
    setValues((v) => {
      const kept = categoriesIn(catalogue, citySlug).some((c) => c.slug === v.categorySlug);
      return { ...v, citySlug, categorySlug: kept ? v.categorySlug : "" };
    });
  }

  // The Business fields and Owner Phone parsed by the shared schemas, or undefined after
  // showing field errors.
  function parseForm(): { details: CreateBusinessInput; ownerPhone: string } | undefined {
    const parsed = createBusinessSchema.safeParse(values);
    const owner = indianPhoneSchema.safeParse(ownerPhone);
    setErrors({
      ...(parsed.success ? {} : Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message]))),
      ...(owner.success ? {} : { ownerPhone: owner.error.issues[0]?.message }),
    });
    return parsed.success && owner.success ? { details: parsed.data, ownerPhone: owner.data } : undefined;
  }

  // Details step: list straight away if this Owner Phone is already logged in, otherwise text a
  // code and move to the OTP step.
  async function onSubmitDetails(e: React.FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const form = parseForm();
    if (!form) return;

    if (loggedInPhone === form.ownerPhone) return createListing(form.details);
    await requestCode(form.ownerPhone);
  }

  // Texts a code to the Owner Phone `phone`. Errors land on the Owner Phone field (details step)
  // or under the code input (OTP step, i.e. a resend).
  async function requestCode(phone: string) {
    setSubmitting(true);
    const error = await authErrorOf(authClient.phoneNumber.sendOtp({ phoneNumber: toOwnerPhone(phone) }));
    setSubmitting(false);

    if (!error) {
      setStep("otp");
      setCode("");
      setCodeError(undefined);
      setResendAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
      return;
    }
    if (step === "otp") setCodeError(error);
    else setErrors({ ownerPhone: error });
  }

  // OTP step: verify the code, which logs the Owner in, then list the Business.
  async function onSubmitCode(e: React.FormEvent) {
    e.preventDefault();
    const form = parseForm();
    if (!form) return setStep("details");

    setSubmitting(true);
    const error = await authErrorOf(
      authClient.phoneNumber.verify({ phoneNumber: toOwnerPhone(form.ownerPhone), code }),
    );
    setSubmitting(false);

    if (error) return setCodeError(error);
    setLoggedInPhone(form.ownerPhone);
    await createListing(form.details);
  }

  // POSTs the Business as the logged-in Owner. Field errors send the Owner back to the details
  // step; a 401 (session gone) forgets the login so continuing asks for a fresh code.
  async function createListing(details: CreateBusinessInput) {
    setSubmitting(true);
    const result = await postBusiness(details);
    setSubmitting(false);

    if (result.ok) {
      setCreated(result.data);
      return;
    }
    const fieldErrors: FieldErrors = Object.fromEntries(
      result.details.filter((d) => d.field).map((d) => [d.field, d.message]),
    );
    if (result.status === 401) {
      setLoggedInPhone(undefined);
      fieldErrors.ownerPhone = "Verify your mobile number again";
    }
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length === 0) setFormError(result.message);
    setStep("details");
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
                {created ? "You're listed!" : step === "otp" ? "Verify your phone" : "Claim your rank"}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {created ? (
                  "Your Business is saved. Bidding for a Position comes next."
                ) : step === "otp" ? (
                  <>Enter the {OTP_LENGTH}-digit code we texted to <span className="font-semibold text-foreground">+91 {ownerPhone}</span></>
                ) : (
                  <>Tell us about your Business. Bid: <span className="font-semibold text-primary">{bid}</span></>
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
              <Dialog.Close className="mt-4 h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85">
                Done
              </Dialog.Close>
            </div>
          ) : step === "otp" ? (
            <form onSubmit={onSubmitCode} noValidate className="flex min-h-0 flex-col">
              <div className="flex flex-col items-center gap-4 px-6 py-8">
                <ShieldCheck className="size-10 text-primary" />
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
                  aria-label="Verification code"
                  aria-invalid={codeError ? true : undefined}
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  autoFocus
                  maxLength={OTP_LENGTH}
                  placeholder={"•".repeat(OTP_LENGTH)}
                  className={`${INPUT} h-14 max-w-60 text-center text-2xl font-semibold tracking-[0.5em] tabular-nums`}
                />
                {codeError && <p className="text-center text-sm text-destructive">{codeError}</p>}
                <ResendCode availableAt={resendAt} busy={submitting} onResend={() => requestCode(ownerPhone)} />
              </div>

              <div className="flex justify-between gap-2 border-t border-border px-6 py-4">
                <button
                  type="button"
                  onClick={() => setStep("details")}
                  className="inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <ArrowLeft className="size-4" /> Edit details
                </button>
                <button
                  type="submit"
                  disabled={submitting || code.length !== OTP_LENGTH}
                  className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-60"
                >
                  {submitting ? "Verifying…" : "Verify & list"}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={onSubmitDetails} noValidate className="flex min-h-0 flex-col">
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
                  <Field label="Address" error={errors.addressLine}>
                    <input className={INPUT} value={values.addressLine} onChange={set("addressLine")} aria-invalid={invalid("addressLine")} placeholder="Shop no., building, street" />
                  </Field>
                </div>
                <Field label="Locality" error={errors.locality}>
                  <input className={INPUT} value={values.locality} onChange={set("locality")} aria-invalid={invalid("locality")} placeholder="e.g. Koregaon Park" />
                </Field>
                <Field label="Pincode" error={errors.pincode}>
                  <input className={INPUT} value={values.pincode} onChange={set("pincode")} aria-invalid={invalid("pincode")} inputMode="numeric" maxLength={6} placeholder="411001" />
                </Field>
                <Field label="Your mobile (for login)" error={errors.ownerPhone}>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">+91</span>
                    <input className={`${INPUT} pl-12`} value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} aria-invalid={invalid("ownerPhone")} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="9876543210" />
                  </div>
                  {verified && !errors.ownerPhone && (
                    <span className="inline-flex items-center gap-1 text-xs text-live">
                      <ShieldCheck className="size-3.5" /> Verified
                    </span>
                  )}
                </Field>
                <Field label="Contact phone (for customers)" error={errors.contactPhone}>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">+91</span>
                    <input className={`${INPUT} pl-12`} value={values.contactPhone} onChange={set("contactPhone")} aria-invalid={invalid("contactPhone")} type="tel" inputMode="numeric" maxLength={10} placeholder="9876543210" />
                  </div>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Website" error={errors.website}>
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

              <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
                <Dialog.Close className="h-11 rounded-full px-5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                  Cancel
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-60"
                >
                  {submitting ? "Please wait…" : verified ? "Claim rank" : "Send code"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
