import { INPUT } from "@/lib/form-styles";

// A 10-digit phone input with a fixed +91 prefix.
export function PhoneInput({ invalid, ...props }: React.ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <div className="relative flex-1">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">+91</span>
      <input {...props} aria-invalid={invalid || undefined} className={`${INPUT} pl-12`} type="tel" inputMode="numeric" maxLength={10} placeholder="9876543210" />
    </div>
  );
}
