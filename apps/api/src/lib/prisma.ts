import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "@repo/env/server";
import { PrismaClient } from "../generated/prisma/client.js";

// Single shared Prisma client. Only repositories should import this.
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});
