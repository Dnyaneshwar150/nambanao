"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  createBusinessSchema,
  type BusinessResponse,
  type CatalogueResponse,
  type CreateBusinessInput,
} from "@repo/shared";
import { CheckCircle2, ChevronDown, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { postBusiness } from "@/lib/api-client";
import { categoriesIn, findCategory, findCity } from "@/lib/catalogue";

type FormValues = Record<keyof CreateBusinessInput, string>;
type FieldErrors = Partial<Record<keyof CreateBusinessInput, string>>;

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

// The "Claim rank" modal: collects every Business field, validates with the shared schema,
// then POSTs to the API. `initial` pre-fills what the claim bar already knows (name, City,
// Category); `bid` is shown for context only, since bidding isn't built yet. The City dropdown
// offers the catalogue's Cities and the Category dropdown the selected City's available
// Categories; switching City clears a Category the new City doesn't have.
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
    phone: "",
    description: "",
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<BusinessResponse>();

  const set = (field: keyof FormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));
  const invalid = (field: keyof FormValues) => (errors[field] ? true : undefined);
  const categories = categoriesIn(catalogue, values.citySlug);

  function onCityChange(e: { target: { value: string } }) {
    const citySlug = e.target.value;
    setValues((v) => {
      const kept = categoriesIn(catalogue, citySlug).some((c) => c.slug === v.categorySlug);
      return { ...v, citySlug, categorySlug: kept ? v.categorySlug : "" };
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(undefined);

    const parsed = createBusinessSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});

    setSubmitting(true);
    const result = await postBusiness(parsed.data);
    setSubmitting(false);

    if (result.ok) {
      setCreated(result.data);
      return;
    }
    const fieldErrors = Object.fromEntries(
      result.details.filter((d) => d.field).map((d) => [d.field, d.message]),
    );
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length === 0) setFormError(result.message);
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
                {created
                  ? "Your Business is saved. Bidding for a Position comes next."
                  : <>Tell us about your Business. Bid: <span className="font-semibold text-primary">{bid}</span></>}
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
          ) : (
            <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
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
                <div className="sm:col-span-2">
                  <Field label="Phone" error={errors.phone}>
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">+91</span>
                      <input className={`${INPUT} pl-12`} value={values.phone} onChange={set("phone")} aria-invalid={invalid("phone")} type="tel" inputMode="numeric" maxLength={10} placeholder="9876543210" />
                    </div>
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
                  {submitting ? "Saving…" : "Claim rank"}
                </button>
              </div>
            </form>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
