import { cookies } from "next/headers";
import { db } from "./db";
import { stockOf } from "./stock";

type CartItem = { id: string; qty: number };

export async function readCart(): Promise<CartItem[]> {
  const raw = (await cookies()).get("cart")?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (i) =>
          typeof i?.id === "string" && Number.isInteger(i?.qty) && i.qty > 0,
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

export async function writeCart(items: CartItem[]) {
  (await cookies()).set("cart", JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearCart() {
  (await cookies()).delete("cart");
}

export async function getCartCount() {
  const items = await readCart();
  return items.reduce((n, i) => n + i.qty, 0);
}

export async function getCartLines() {
  const items = await readCart();
  if (!items.length) return { lines: [], subtotalMinor: 0 };

  const products = await db.product.findMany({
    where: { id: { in: items.map((i) => i.id) }, published: true },
    include: { batches: true },
  });

  const lines = items.flatMap((i) => {
    const product = products.find((p) => p.id === i.id);
    if (!product || product.quoteOnly) return [];
    const stock = stockOf(product.batches);
    return [
      {
        product,
        qty: i.qty,
        stock,
        available: stock >= i.qty,
        lineMinor: product.priceMinor * i.qty,
      },
    ];
  });

  return {
    lines,
    subtotalMinor: lines.reduce((s, l) => s + l.lineMinor, 0),
  };
}
