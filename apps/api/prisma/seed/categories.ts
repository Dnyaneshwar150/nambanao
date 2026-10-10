import { CATEGORIES } from "@repo/shared";
import type { PrismaClient } from "../../src/generated/prisma/client.js";

// Idempotent: upserts the shared Category list by slug (list order is sortOrder), never
// deletes categories missing from the list.
export async function seedCategories(prisma: PrismaClient) {
  for (const [sortOrder, { name, slug }] of CATEGORIES.entries()) {
    await prisma.category.upsert({
      where: { slug },
      update: { name, sortOrder },
      create: { name, slug, sortOrder },
    });
  }
  console.log(`[seed] categories: ${CATEGORIES.length} upserted`);
}
