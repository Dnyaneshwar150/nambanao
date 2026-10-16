import { z } from "zod";
import { indianPhoneSchema } from "./phone";

// An optional public http(s) website. A bare domain ("brewbean.in") gets https:// added, so
// owners can type it the way they'd say it; a blank one counts as none.
const websiteSchema = z.preprocess(
  (value) => (typeof value === "string" && !value.trim() ? undefined : value),
  z
    .string()
    .trim()
    .max(300)
    .transform((value) => (/^https?:\/\//i.test(value) ? value : `https://${value}`))
    .pipe(z.url({ protocol: /^https?$/, hostname: z.regexes.domain, error: "Enter a valid website, e.g. brewbean.in" }))
    .optional(),
);

// The Business fields the listing form collects. The API validates with it and the form reuses
// it, so both sides agree on what a valid Business is. City and Category are given by slug.
export const createBusinessSchema = z.object({
  citySlug: z.string().trim().min(1, "City is required"),
  categorySlug: z.string().trim().min(1, "Category is required"),
  name: z.string().trim().min(1, "Name is required").max(120),
  addressLine: z.string().trim().min(1, "Address is required").max(300),
  locality: z.string().trim().min(1, "Locality is required").max(120),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
  // The number customers call. Needs no OTP and may differ from the Owner Phone.
  contactPhone: indianPhoneSchema,
  website: websiteSchema,
  // A blank description counts as none, so "no description" is always stored as null.
  description: z
    .string()
    .trim()
    .max(2000)
    .transform((value) => value || undefined)
    .optional(),
});

// Step 1 of the Claim dialog: what the Business is and where, asked alongside the Owner
// Phone before it is proved. The rest of createBusinessSchema is step 2.
export const businessBasicsSchema = createBusinessSchema.pick({ name: true, citySlug: true, categorySlug: true });

// Body of POST /businesses. The Owner comes from the session, never the body.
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
  contactPhone: string;
  website: string | null;
  description: string | null;
  createdAt: string;
};

// One entry of GET /cities/:citySlug/categories: a Category open for listing in that City.
export type AvailableCityCategory = {
  slug: string;
  name: string;
  sortOrder: number;
};

// A Business as its public card shows it, in a Ranking, Business Search or My Businesses.
export type BusinessSummary = {
  id: number;
  name: string;
  description: string | null;
  locality: string;
  contactPhone: string;
  city: { slug: string; name: string };
  category: { slug: string; name: string };
};

// One row of GET /businesses: a Business at its place in a Ranking. `rank` is 1-based and set by
// the API, so the web app renders rows in the order given and never recomputes it.
export type RankedBusiness = BusinessSummary & { rank: number };

// GET /me/businesses: the logged-in Owner's Businesses, newest first.
export type MyBusinessesResponse = { businesses: BusinessSummary[] };

// GET /businesses?city=&category=&page=&pageSize=: one page of a Ranking, top-ranked first. Both
// filters are optional; `total` counts the whole Ranking so the client can build its pager.
export type BusinessRankingResponse = {
  businesses: RankedBusiness[];
  total: number;
  page: number;
  pageSize: number;
};

// Rows per Ranking page when the client doesn't ask, and the most it may ask for.
export const RANKING_PAGE_SIZE = 20;
export const RANKING_MAX_PAGE_SIZE = 50;
