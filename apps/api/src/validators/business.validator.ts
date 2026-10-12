import { RANKING_MAX_PAGE_SIZE, RANKING_PAGE_SIZE } from "@repo/shared";
import { z } from "zod";

// Query for GET /businesses. Unknown or inactive slugs are not an error; they match nothing.
// `page` is 1-based; a page past the end comes back empty with the real `total`.
export const listBusinessesSchema = z.object({
  city: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(RANKING_MAX_PAGE_SIZE).default(RANKING_PAGE_SIZE),
});

export type ListBusinessesInput = z.infer<typeof listBusinessesSchema>;
