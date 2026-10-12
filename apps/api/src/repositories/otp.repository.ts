import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

type OtpCodeRow = {
  id: number;
  attempts: number;
  expiresAt: Date;
  verifiedAt: Date | null;
  createdAt: Date;
};

// Records a newly sent code.
export function insertOtpCode(data: Prisma.OtpCodeCreateInput): Promise<{ id: number }> {
  return prisma.otpCode.create({ data, select: { id: true } });
}

// The newest code sent to `phone` for `purpose`, or null. Older codes are never checked.
export function findLatestOtpCode(phone: string, purpose: string): Promise<OtpCodeRow | null> {
  return prisma.otpCode.findFirst({
    where: { phone, purpose },
    orderBy: { createdAt: "desc" },
    select: { id: true, attempts: true, expiresAt: true, verifiedAt: true, createdAt: true },
  });
}

// How many codes were sent to `phone` for `purpose` since `since`, for the hourly send limit.
export function countOtpCodesSince(phone: string, purpose: string, since: Date): Promise<number> {
  return prisma.otpCode.count({ where: { phone, purpose, createdAt: { gte: since } } });
}

// Records one wrong guess against a code.
export function incrementOtpAttempts(id: number): Promise<{ id: number }> {
  return prisma.otpCode.update({ where: { id }, data: { attempts: { increment: 1 } }, select: { id: true } });
}

// Marks a code verified and attaches the token issued for it. Only succeeds once per code
// (returns count 0 if it was already verified), so two racing verifies can't both get a token.
export function markOtpVerified(id: number, tokenHash: string, tokenExpiresAt: Date): Promise<{ count: number }> {
  return prisma.otpCode.updateMany({
    where: { id, verifiedAt: null },
    data: { verifiedAt: new Date(), tokenHash, tokenExpiresAt },
  });
}

// Spends a verification token: succeeds (count 1) only for an unspent, unexpired token issued
// for this phone and purpose. The single conditional update makes double-spending impossible.
export function consumeOtpToken(tokenHash: string, phone: string, purpose: string): Promise<{ count: number }> {
  const now = new Date();
  return prisma.otpCode.updateMany({
    where: { tokenHash, phone, purpose, tokenConsumedAt: null, tokenExpiresAt: { gt: now } },
    data: { tokenConsumedAt: now },
  });
}
