"use client";

import { updateBusinessSchema, type MyBusiness, type UpdateBusinessInput } from "@repo/shared";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormField } from "@/components/form-field";
import { PhoneInput } from "@/components/phone-input";
import { patchMyBusiness } from "@/lib/api-client";
import { INPUT, PRIMARY_BUTTON } from "@/lib/form-styles";

type FormValues = Record<keyof UpdateBusinessInput, string>;
type FieldErrors = Partial<Record<keyof FormValues, string>>;

// The form's input values for a Business as saved; a missing website or description is blank.
const toValues = (business: MyBusiness): FormValues => ({
  contactPhone: business.contactPhone,
  website: business.website ?? "",
  description: business.description ?? "",
});

// The Edit Business dialog's form for a Business's editable fields (Contact Phone, website,
// description), starting from the saved values. Validates with the shared schema, PATCHes, then
// calls `onSaved` (which closes the dialog). A 401 sends the Owner to log in again.
export function EditBusinessForm({ business, onSaved }: { business: MyBusiness; onSaved: () => void }) {
  const router = useRouter();
  const [values, setValues] = useState(() => toValues(business));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof FormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));
  const invalid = (field: keyof FormValues) => (errors[field] ? true : undefined);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const parsed = updateBusinessSchema.safeParse(values);
    if (!parsed.success) {
      return setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
    }

    setSubmitting(true);
    const result = await patchMyBusiness(business.id, parsed.data);
    setSubmitting(false);

    if (result.ok) return onSaved();
    if (result.status === 401) return router.push("/?login=1");
    const fieldErrors: FieldErrors = Object.fromEntries(
      result.details.filter((d) => d.field).map((d) => [d.field, d.message]),
    );
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length === 0) setFormError(result.message);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormField label="Contact phone (for customers)" error={errors.contactPhone}>
        <PhoneInput value={values.contactPhone} onChange={set("contactPhone")} invalid={invalid("contactPhone")} />
      </FormField>
      <FormField label="Website" error={errors.website} optional>
        <input className={INPUT} value={values.website} onChange={set("website")} aria-invalid={invalid("website")} type="url" inputMode="url" autoComplete="url" placeholder="brewbean.in" />
      </FormField>
      <FormField label="Description" error={errors.description} optional>
        <textarea className={`${INPUT} h-32 resize-none py-2.5`} value={values.description} onChange={set("description")} aria-invalid={invalid("description")} placeholder="What makes your Business worth a visit?" />
      </FormField>
      {formError && <p className="text-sm text-destructive">{formError}</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={submitting} className={PRIMARY_BUTTON}>
          {submitting ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
