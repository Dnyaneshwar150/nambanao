import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

// Inserts a Business. The caller must already have checked the City Category is available;
// the composite FK only guarantees the pair exists.
export function insertBusiness(data: Prisma.BusinessUncheckedCreateInput) {
  return prisma.business.create({
    data,
    select: {
      id: true,
      name: true,
      addressLine: true,
      locality: true,
      pincode: true,
      phone: true,
      description: true,
      createdAt: true,
    },
  });
}
