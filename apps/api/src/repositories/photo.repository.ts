import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

type PhotoRow = { id: number; key: string };

const photoSelect = { id: true, key: true } satisfies Prisma.PhotoSelect;

// A Business's Gallery, oldest first (id breaks a tie).
export function findPhotos(businessId: number): Promise<PhotoRow[]> {
  return prisma.photo.findMany({
    where: { businessId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: photoSelect,
  });
}

// How many Photos a Business's Gallery holds.
export function countPhotos(businessId: number): Promise<number> {
  return prisma.photo.count({ where: { businessId } });
}

// The Photo stored at `key`, or null when there's none.
export function findPhotoByKey(key: string): Promise<PhotoRow | null> {
  return prisma.photo.findUnique({ where: { key }, select: photoSelect });
}

// Adds a Photo to a Business's Gallery unless it already holds `max`. The Business row is locked
// while counting, so parallel confirms can't take the Gallery past `max`. "duplicate" when `key`
// already has a Photo (a confirm racing this one).
export async function insertPhoto(
  businessId: number,
  key: string,
  max: number,
): Promise<PhotoRow | "full" | "duplicate"> {
  try {
    return await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM businesses WHERE id = ${businessId} FOR UPDATE`;
      if ((await tx.photo.count({ where: { businessId } })) >= max) return "full";
      return tx.photo.create({ data: { businessId, key }, select: photoSelect });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return "duplicate";
    throw error;
  }
}

// Deletes the Photos among `ids` that belong to the Business and returns their keys; ids of other
// Businesses' Photos are ignored.
export function deletePhotos(businessId: number, ids: number[]): Promise<string[]> {
  return prisma.$transaction(async (tx) => {
    const rows = await tx.photo.findMany({ where: { businessId, id: { in: ids } }, select: photoSelect });
    await tx.photo.deleteMany({ where: { id: { in: rows.map((row) => row.id) } } });
    return rows.map((row) => row.key);
  });
}
