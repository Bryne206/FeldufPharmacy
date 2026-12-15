import { randomBytes } from "node:crypto";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { db } from "./db";
import { allocateStock, restoreStock, type Allocation } from "./stock";
import { sendOrderEmail } from "./mail";

export function newReference() {
  return `ORD-${randomBytes(6).toString("hex").toUpperCase()}`;
}

export function deliveryFee(
  zone: { feeMinor: number; freeOverMinor: number | null },
  subtotalMinor: number,
) {
  return zone.freeOverMinor != null && subtotalMinor >= zone.freeOverMinor
    ? 0
    : zone.feeMinor;
}

type NewOrder = {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  notes?: string;
  zoneId: string;
  paymentMethod: PaymentMethod;
  prescriptionFile?: string;
  deliveryMinor: number;
  lines: { productId: string; name: string; unitPriceMinor: number; qty: number }[];
};

// Creates the order and reserves stock atomically (first-expiry-first-out).
export async function createOrder(input: NewOrder) {
  const subtotalMinor = input.lines.reduce(
    (s, l) => s + l.unitPriceMinor * l.qty,
    0,
  );
  const reference = newReference();

  const order = await db.$transaction(async (tx) => {
    const items: Prisma.OrderItemCreateWithoutOrderInput[] = [];
    for (const l of input.lines) {
      const allocations = await allocateStock(tx, l.productId, l.qty);
      items.push({
        product: { connect: { id: l.productId } },
        name: l.name,
        unitPriceMinor: l.unitPriceMinor,
        quantity: l.qty,
        allocations: allocations as unknown as Prisma.InputJsonValue,
      });
    }
    return tx.order.create({
      data: {
        reference,
        status:
          input.paymentMethod === "PAY_ON_DELIVERY"
            ? "PROCESSING"
            : "PENDING_PAYMENT",
        paymentMethod: input.paymentMethod,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email,
        address: input.address,
        notes: input.notes,
        prescriptionFile: input.prescriptionFile,
        zone: { connect: { id: input.zoneId } },
        subtotalMinor,
        deliveryMinor: input.deliveryMinor,
        totalMinor: subtotalMinor + input.deliveryMinor,
        items: { create: items },
      },
      include: { items: true },
    });
  });

  await sendOrderEmail(order, "We received your order");
  return order;
}

// Safe to call many times (webhook + callback can both fire).
export async function markPaid(reference: string, paidAmountMinor?: number) {
  const order = await db.order.findUnique({
    where: { reference },
    include: { items: true },
  });
  if (!order || order.paymentStatus === "PAID") return order;
  if (paidAmountMinor != null && paidAmountMinor < order.totalMinor) return order;

  const updated = await db.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: "PAID",
      paidAt: new Date(),
      status: order.status === "PENDING_PAYMENT" ? "PAID" : order.status,
    },
    include: { items: true },
  });
  await sendOrderEmail(updated, "Payment received");
  return updated;
}

export async function cancelOrder(orderId: string) {
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.status === "CANCELLED") return;
    for (const item of order.items) {
      const allocations = (item.allocations ?? []) as unknown as Allocation[];
      await restoreStock(tx, allocations);
    }
    await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    });
  });
}
