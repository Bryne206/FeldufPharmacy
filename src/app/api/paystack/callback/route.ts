import { NextRequest, NextResponse } from "next/server";
import { markPaid } from "@/lib/orders";
import { verifyTransaction } from "@/lib/paystack";

// Paystack sends the customer back here after payment.
// We verify with Paystack's API; we never trust the query string alone.
export async function GET(req: NextRequest) {
  const reference =
    req.nextUrl.searchParams.get("reference") ??
    req.nextUrl.searchParams.get("trxref");
  const base = req.nextUrl.origin;
  if (!reference) return NextResponse.redirect(new URL("/", base));

  try {
    const tx = await verifyTransaction(reference);
    if (tx?.status === "success") {
      await markPaid(reference, tx.amount);
    }
  } catch (err) {
    console.error("[paystack callback]", err);
  }
  return NextResponse.redirect(new URL(`/order/${reference}`, base));
}
