import { prisma } from "../lib/prisma.js";

// Records a Bid's Payment as CREATED for the Razorpay Order just made for it.
export async function insertPayment(businessId: number, amount: number, razorpayOrderId: string): Promise<void> {
  await prisma.payment.create({ data: { businessId, amount, razorpayOrderId }, select: { id: true } });
}

// The Business a Payment is for, by its Razorpay Order id, or null when there's no such Payment or
// another Owner holds the Business.
export function findOwnerPayment(ownerId: string, razorpayOrderId: string): Promise<{ businessId: number } | null> {
  return prisma.payment.findFirst({
    where: { razorpayOrderId, business: { ownerId } },
    select: { businessId: true },
  });
}

// Settles a Bid in one transaction: marks its Payment PAID, then adds its amount to the Business's
// Bid Total (creating its TopBidder row on the first paid Bid). Only a CREATED Payment is
// updated, so a second call for the same Order (or an unknown Order) changes nothing and returns
// false; true when this call settled it.
export function settlePayment(razorpayOrderId: string, razorpayPaymentId: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const { count } = await tx.payment.updateMany({
      where: { razorpayOrderId, status: "CREATED" },
      data: { status: "PAID", paidAt: now, razorpayPaymentId },
    });
    if (count === 0) return false;

    const { amount, business } = await tx.payment.findUniqueOrThrow({
      where: { razorpayOrderId },
      select: { amount: true, business: { select: { id: true, cityId: true, categoryId: true } } },
    });
    await tx.topBidder.upsert({
      where: { businessId: business.id },
      create: {
        businessId: business.id,
        cityId: business.cityId,
        categoryId: business.categoryId,
        amount,
        lastPaidAt: now,
      },
      update: { amount: { increment: amount }, lastPaidAt: now },
      select: { businessId: true },
    });
    return true;
  });
}
