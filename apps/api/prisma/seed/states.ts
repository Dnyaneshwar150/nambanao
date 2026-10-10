import { CITIES } from "@repo/shared";
import type { PrismaClient } from "../../src/generated/prisma/client.js";

// The States of the shared City list, deduplicated by slug.
const STATES = [...new Map(CITIES.map(({ state }) => [state.slug, state])).values()];

// Idempotent: upserts by slug, never deletes.
export async function seedStates(prisma: PrismaClient) {
  for (const { name, slug } of STATES) {
    await prisma.state.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }
  console.log(`[seed] states: ${STATES.length} upserted`);
}
