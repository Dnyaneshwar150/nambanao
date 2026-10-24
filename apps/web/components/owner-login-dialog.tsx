"use client";

import { Dialog } from "@base-ui/react/dialog";
import { indianPhoneSchema, OTP_LENGTH, toOwnerPhone } from "@repo/shared";
import { Store, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormField } from "@/components/form-field";
import { PhoneInput } from "@/components/phone-input";
import { ResendCode } from "@/components/resend-code";
import { checkOwner } from "@/lib/api-client";
import { authClient, authErrorOf, RESEND_COOLDOWN_SECONDS } from "@/lib/auth-client";
import { CODE_INPUT, GHOST_BUTTON, INPUT, PRIMARY_BUTTON } from "@/lib/form-styles";

// The header's "Log in" modal. The Owner types their phone, which is checked against the API
// before any code is texted: a number holding no Businesses gets a "List your business" prompt
// (calling `onListBusiness` with the number) and no SMS. Otherwise a code is texted, and verifying
// it logs the Owner in and lands on My Businesses, or with `onLoggedIn` (the claim bar) closes and
// calls it instead. Editing the number goes back to the start.
export function OwnerLoginDialog({
  open,
  onOpenChange,
  onListBusiness,
  onLoggedIn,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onListBusiness: (phone: string) => void;
  onLoggedIn?: () => void;
}) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  // The number the last code was texted to, or found to hold no Businesses.
  const [codeSentTo, setCodeSentTo] = useState<string>();
  const [noBusinessesFor, setNoBusinessesFor] = useState<string>();
  const [code, setCode] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [phoneError, setPhoneError] = useState<string>();
  const [codeError, setCodeError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const codeSent = codeSentTo !== undefined && codeSentTo === phone;
  const noBusinesses = noBusinessesFor !== undefined && noBusinessesFor === phone;

  // Texts a code to `to` and shows the code input.
  async function requestCode(to: string) {
    setSubmitting(true);
    const error = await authErrorOf(authClient.phoneNumber.sendOtp({ phoneNumber: toOwnerPhone(to) }));
    setSubmitting(false);

    if (error) return codeSent ? setCodeError(error) : setPhoneError(error);
    setCodeError(undefined);
    setCodeSentTo(to);
    setCode("");
    setResendAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
  }

  // Checks the number holds Businesses, then texts a code.
  async function onSubmitPhone() {
    const parsed = indianPhoneSchema.safeParse(phone);
    if (!parsed.success) return setPhoneError(parsed.error.issues[0]?.message);
    setPhoneError(undefined);

    setSubmitting(true);
    const result = await checkOwner(parsed.data);
    setSubmitting(false);

    if (!result.ok) return setPhoneError(result.message);
    if (!result.data.hasBusinesses) return setNoBusinessesFor(parsed.data);
    await requestCode(parsed.data);
  }

  // Verifies the code, which logs the Owner in, then lands on My Businesses (or calls onLoggedIn).
  async function onSubmitCode() {
    if (code.length !== OTP_LENGTH) return setCodeError(`Enter the ${OTP_LENGTH}-digit code`);

    setSubmitting(true);
    const error = await authErrorOf(authClient.phoneNumber.verify({ phoneNumber: toOwnerPhone(phone), code }));
    if (error) {
      setSubmitting(false);
      return setCodeError(error);
    }
    onOpenChange(false);
    if (onLoggedIn) onLoggedIn();
    else router.push("/my-businesses");
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl transition-all duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 pt-6 pb-4">
            <div>
              <Dialog.Title className="text-xl font-semibold tracking-tight">Log in</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                {onLoggedIn ? "Log in to bid for one of your Businesses." : <>Manage the Businesses you&rsquo;ve listed.</>}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <form
            noValidate
            className="flex min-h-0 flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              if (codeSent) onSubmitCode();
              else if (!noBusinesses) onSubmitPhone();
            }}
          >
            <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
              <FormField label="Your mobile" error={phoneError}>
                <PhoneInput
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  invalid={phoneError !== undefined}
                  autoComplete="tel-national"
                  autoFocus
                />
              </FormField>

              {noBusinesses && (
                <div className="flex flex-col items-start gap-3 rounded-2xl bg-muted px-4 py-4">
                  <p className="text-sm">
                    No Businesses are listed with <span className="font-semibold">+91 {phone}</span> yet.
                  </p>
                  <button type="button" onClick={() => onListBusiness(phone)} className={`inline-flex items-center gap-2 ${PRIMARY_BUTTON}`}>
                    <Store className="size-4" /> List your business
                  </button>
                </div>
              )}

              {codeSent && (
                <div className="flex flex-col gap-2">
                  <FormField label={`Code texted to +91 ${codeSentTo}`} error={codeError}>
                    <input
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
                      aria-invalid={codeError ? true : undefined}
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      autoFocus
                      maxLength={OTP_LENGTH}
                      placeholder={"•".repeat(OTP_LENGTH)}
                      className={`${INPUT} ${CODE_INPUT}`}
                    />
                  </FormField>
                  <ResendCode availableAt={resendAt} busy={submitting} onResend={() => requestCode(codeSentTo!)} />
                </div>
              )}
            </div>

            {!noBusinesses && (
              <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
                <Dialog.Close className={GHOST_BUTTON}>Cancel</Dialog.Close>
                <button type="submit" disabled={submitting} className={PRIMARY_BUTTON}>
                  {submitting ? "Please wait…" : codeSent ? "Verify & log in" : "Send code"}
                </button>
              </div>
            )}
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
