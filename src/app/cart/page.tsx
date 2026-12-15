import Link from "next/link";
import { getCartLines } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import ProductImage from "@/components/ProductImage";
import { setCartQty } from "../actions";

export const metadata = { title: "Your cart" };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const { lines, subtotalMinor } = await getCartLines();

  if (lines.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-3xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add some products to get started.</p>
        <Link href="/shop" className="btn btn-primary mt-6">Browse products</Link>
      </div>
    );
  }

  const blocked = lines.some((l) => !l.available);

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold sm:text-4xl">Your cart</h1>

      <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[1fr_340px] lg:gap-8">
        <ul className="space-y-4">
          {lines.map(({ product, qty, available, stock, lineMinor }) => (
            <li key={product.id} className="card flex gap-3 p-3 sm:gap-4 sm:p-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-24">
                <ProductImage src={product.imageUrl} alt={product.name} kind={product.kind} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/product/${product.slug}`} className="font-semibold hover:text-brand">
                  {product.name}
                </Link>
                <p className="text-sm text-muted">
                  {formatMoney(product.priceMinor)} each
                  {product.requiresPrescription && " · Prescription required"}
                </p>
                {!available && (
                  <p className="mt-1 text-sm font-medium text-red-600">
                    {stock > 0 ? `Only ${stock} available — please reduce the quantity.` : "Out of stock — please remove."}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
                  <div className="flex items-center gap-1">
                    <form action={setCartQty.bind(null, product.id, qty - 1)}>
                      <button className="h-8 w-8 rounded-full border border-line" aria-label="Decrease">−</button>
                    </form>
                    <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                    <form action={setCartQty.bind(null, product.id, qty + 1)}>
                      <button className="h-8 w-8 rounded-full border border-line" aria-label="Increase">+</button>
                    </form>
                    <form action={setCartQty.bind(null, product.id, 0)} className="ml-2">
                      <button className="text-sm text-muted underline hover:text-red-600">Remove</button>
                    </form>
                  </div>
                  <p className="font-bold">{formatMoney(lineMinor)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card h-fit p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-semibold">{formatMoney(subtotalMinor)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="text-muted">Calculated at checkout</dd>
            </div>
          </dl>
          {blocked ? (
            <button className="btn btn-primary mt-6 w-full" disabled>Fix stock issues to continue</button>
          ) : (
            <Link href="/checkout" className="btn btn-primary mt-6 w-full">Checkout</Link>
          )}
          <Link href="/shop" className="mt-3 block text-center text-sm text-muted hover:text-brand">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
