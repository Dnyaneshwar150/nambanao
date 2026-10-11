import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import { seedBusinesses } from "./businesses.js";
import { seedCategories } from "./categories.js";
import { seedCities } from "./cities.js";
import { seedStates } from "./states.js";

// The seed only needs the database, so it builds its own client from DATABASE_URL instead of
// importing src/lib/prisma.ts, whose @repo/env/server check also demands auth/OAuth secrets.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("[seed] DATABASE_URL is not set (apps/api/.env)");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

// Seed entry point (run via `pnpm db:seed` / `prisma db seed`). Add new seeders here in dependency order.
async function main() {
  await seedCategories(prisma);
  await seedStates(prisma);
  await seedCities(prisma);
  await seedBusinesses(prisma);
}

main()
  .catch((error) => {
    console.error("[seed] failed", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
