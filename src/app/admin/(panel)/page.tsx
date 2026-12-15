import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";

const LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Preparing",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const COLORS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800",
  PAID: "bg-brand-soft text-brand",
  PROCESSING: "bg-blue-100 text-blue-800",
  OUT_FOR_DELIVERY: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-700",
};

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter = status && status in LABELS ? (status as OrderStatus) : undefined;

  const [orders, counts, lowStock] = await Promise.all([
    db.order.findMany({
      where: filter ? { status: filter } : {},
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { zone: true },
    }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.product.findMany({
      where: { published: true, quoteOnly: false },
      include: { batches: true },
    }),
  ]);

  const countOf = (s: OrderStatus) => counts.find((c) => c.status === s)?._count ?? 0;
  const now = new Date();
  const low = lowStock.filter(
    (p) =>
      p.batches.filter((b) => !b.expiryDate || b.expiryDate > now).reduce((s, b) => s + b.quantity, 0) <= 5,
  );
  const soon = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 90);
  const expiring = lowStock.flatMap((p) =>
    p.batches
      .filter((b) => b.quantity > 0 && b.expiryDate && b.expiryDate > now && b.expiryDate < soon)
      .map((b) => ({ p, b })),
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <Link href="/admin" className={`badge ${!filter ? "bg-ink text-white" : "bg-card border border-line"} !px-4 !py-1.5`}>
          All
        </Link>
        {(Object.keys(LABELS) as OrderStatus[]).map((s) => (
          <Link
            key={s}
            href={`/admin?status=${s}`}
            className={`badge !px-4 !py-1.5 ${filter === s ? "bg-ink text-white" : "border border-line bg-card"}`}
          >
            {LABELS[s]} ({countOf(s)})
          </Link>
        ))}
      </div>

      <div className="card overflow-hidden">
        <table className="table-admin table-stack w-full">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Area</th><th>Total</th><th>Payment</th><th>Status</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td data-label="">
                  <Link href={`/admin/orders/${o.id}`} className="font-semibold text-brand hover:underline">{o.reference}</Link>
                  <div className="text-xs text-muted">{o.createdAt.toLocaleString("en-GB")}</div>
                </td>
                <td data-label="Customer"><div>{o.customerName}<div className="text-xs text-muted">{o.phone}</div></div></td>
                <td data-label="Area">{o.zone.name}</td>
                <td data-label="Total" className="font-medium">{formatMoney(o.totalMinor)}</td>
                <td data-label="Payment">
                  <div>
                  <span className={`badge ${o.paymentStatus === "PAID" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                    {o.paymentStatus === "PAID" ? "Paid" : "Unpaid"}
                  </span>
                  <div className="text-xs text-muted">{o.paymentMethod.replaceAll("_", " ").toLowerCase()}</div>
                  </div>
                </td>
                <td data-label="Status"><span className={`badge ${COLORS[o.status]}`}>{LABELS[o.status]}</span></td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td data-label="" colSpan={6} className="py-10 text-center text-muted">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {(low.length > 0 || expiring.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {low.length > 0 && (
            <div className="card p-5">
              <h2 className="text-lg font-semibold">Low or out of stock</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {low.slice(0, 10).map((p) => (
                  <li key={p.id}><Link href={`/admin/products/${p.id}`} className="hover:text-brand hover:underline">{p.name}</Link></li>
                ))}
              </ul>
            </div>
          )}
          {expiring.length > 0 && (
            <div className="card p-5">
              <h2 className="text-lg font-semibold">Expiring within 90 days</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {expiring.slice(0, 10).map(({ p, b }) => (
                  <li key={b.id}>
                    <Link href={`/admin/products/${p.id}`} className="hover:text-brand hover:underline">{p.name}</Link>{" "}
                    <span className="text-muted">batch {b.batchNo} · {b.expiryDate!.toLocaleDateString("en-GB")} · {b.quantity} left</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
