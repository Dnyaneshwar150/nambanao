import { z } from "zod";
import { indianPhoneSchema } from "./phone";
import type { Photo } from "./photo";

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

// The Business fields an Owner can change after listing. Every other listing field is fixed.
const EDITABLE = { contactPhone: true, website: true, description: true } as const;

// Body of PATCH /me/businesses/:id: every editable field, with the listing form's rules. It
// replaces them all, so a missing website or description clears it. Strict, so a fixed field
// (or anything else) in the body fails validation instead of being silently dropped.
export const updateBusinessSchema = createBusinessSchema.pick(EDITABLE).strict();

export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;

export const BUSINESS_EDITABLE_FIELDS = Object.keys(EDITABLE) as (keyof UpdateBusinessInput)[];
export const BUSINESS_FIXED_FIELDS = Object.keys(createBusinessSchema.omit(EDITABLE).shape) as Exclude<
  keyof CreateBusinessInput,
  keyof UpdateBusinessInput
>[];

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
// `logoUrl` is its Logo's public URL, or null when it has none (the card shows its first letter).
export type BusinessSummary = {
  id: number;
  name: string;
  logoUrl: string | null;
  description: string | null;
  locality: string;
  contactPhone: string;
  city: { slug: string; name: string };
  category: { slug: string; name: string };
};

// One row of a Ranking: a Business at the Position it holds, with its Bid Total in paise.
// `position` is 1-based and set by the API, so the web app renders rows in the order given and
// never recomputes it.
export type RankedBusiness = BusinessSummary & { position: number; bidTotal: number };

// One of the logged-in Owner's Businesses on My Businesses, with the Position it holds in its
// Ranking (null when it holds none) and its Bid Total in paise (0 before its first paid Bid), so
// a Bid aiming at a total charges only the difference.
export type OwnedBusiness = BusinessSummary & { position: number | null; bidTotal: number };

// GET /me/businesses: the logged-in Owner's Businesses, newest first.
export type MyBusinessesResponse = { businesses: OwnedBusiness[] };

// A Business with every public field, the Position it holds (null when none) and its Gallery
// oldest first, as its Business Page shows it.
export type PublicBusiness = BusinessSummary & {
  addressLine: string;
  pincode: string;
  website: string | null;
  position: number | null;
  photos: Photo[];
};

// GET /businesses/:id: one Business for its Business Page.
export type PublicBusinessResponse = { business: PublicBusiness };

// GET and PATCH /me/businesses/:id: one of the Owner's Businesses, for editing. The same fields
// the Business Page shows.
export type MyBusiness = PublicBusiness;

export type MyBusinessResponse = { business: MyBusiness };

// GET /businesses?city=&category=&page=&pageSize=: one page of a Ranking, #1 first (highest Bid
// Total; on equal totals, whichever reached it first). Only Businesses holding a Position appear. Both filters are optional; `total` counts the whole
// Ranking so the client can build its pager.
export type BusinessRankingResponse = {
  businesses: RankedBusiness[];
  total: number;
  page: number;
  pageSize: number;
};

// GET /businesses?q=: one page of Business Search. Every matching Business, with no Position.
export type BusinessSearchResponse = Omit<BusinessRankingResponse, "businesses"> & {
  businesses: BusinessSummary[];
};

// Rows per Ranking page when the client doesn't ask, and the most it may ask for.
export const RANKING_PAGE_SIZE = 20;
export const RANKING_MAX_PAGE_SIZE = 50;

// The smallest Bid, in paise (₹1). There is no largest.
export const MIN_BID_PAISE = 100;
