import { z } from "zod";

// Payload for POST /businesses. The API validates with it and a listing form can reuse it, so
// both sides agree on what a valid Business is. City and Category are given by slug.
export const createBusinessSchema = z.object({
  citySlug: z.string().trim().min(1, "City is required"),
  categorySlug: z.string().trim().min(1, "Category is required"),
  name: z.string().trim().min(1, "Name is required").max(120),
  addressLine: z.string().trim().min(1, "Address is required").max(300),
  locality: z.string().trim().min(1, "Locality is required").max(120),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
  // 10 Indian digits, stored without the +91 country code.
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone must be a 10-digit Indian number without +91"),
  // A blank description counts as none, so "no description" is always stored as null.
  description: z
    .string()
    .trim()
    .max(2000)
    .transform((value) => value || undefined)
    .optional(),
});

export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;

// A Business as the API returns it.
export type BusinessResponse = {
  id: number;
  citySlug: string;
  categorySlug: string;
  name: string;
  addressLine: string;
  locality: string;
  pincode: string;
  phone: string;
  description: string | null;
  createdAt: string;
};

// One entry of GET /cities/:citySlug/categories: a Category open for listing in that City.
export type AvailableCityCategory = {
  slug: string;
  name: string;
  sortOrder: number;
};
