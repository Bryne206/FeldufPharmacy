import type { Prisma } from "@prisma/client";

type BatchLike = { quantity: number; expiryDate: Date | null };

// Available stock = quantity across batches that have not expired.
export function stockOf(batches: BatchLike[]) {
  const now = new Date();
  return batches
    .filter((b) => !b.expiryDate || b.expiryDate > now)
    .reduce((sum, b) => sum + b.quantity, 0);
}

export function earliestExpiry(batches: BatchLike[]) {
  const now = new Date();
  const dates = batches
    .filter((b) => b.quantity > 0 && b.expiryDate && b.expiryDate > now)
    .map((b) => b.expiryDate as Date)
    .sort((a, b) => a.getTime() - b.getTime());
  return dates[0] ?? null;
}

export type Allocation = { batchId: string; qty: number };

// First-expiry-first-out. Throws "INSUFFICIENT_STOCK" if it cannot be fulfilled.
export async function allocateStock(
  tx: Prisma.TransactionClient,
  productId: string,
  qty: number,
): Promise<Allocation[]> {
  const batches = await tx.batch.findMany({
    where: {
      productId,
      quantity: { gt: 0 },
      OR: [{ expiryDate: null }, { expiryDate: { gt: new Date() } }],
    },
    orderBy: { expiryDate: { sort: "asc", nulls: "last" } },
  });

  let need = qty;
  const allocations: Allocation[] = [];
  for (const b of batches) {
    if (need <= 0) break;
    const take = Math.min(b.quantity, need);
    // Conditional update keeps stock from going negative under concurrent orders.
    const res = await tx.batch.updateMany({
      where: { id: b.id, quantity: { gte: take } },
      data: { quantity: { decrement: take } },
    });
    if (res.count === 0) throw new Error("INSUFFICIENT_STOCK");
    allocations.push({ batchId: b.id, qty: take });
    need -= take;
  }
  if (need > 0) throw new Error("INSUFFICIENT_STOCK");
  return allocations;
}

export async function restoreStock(
  tx: Prisma.TransactionClient,
  allocations: Allocation[],
) {
  for (const a of allocations) {
    await tx.batch.updateMany({
      where: { id: a.batchId },
      data: { quantity: { increment: a.qty } },
    });
  }
}
