import { NextRequest, NextResponse } from "next/server";
import { markPaid } from "@/lib/orders";
import { validWebhookSignature } from "@/lib/paystack";

// Set this URL in the Paystack dashboard: https://YOUR-DOMAIN/api/paystack/webhook
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!validWebhookSignature(raw, req.headers.get("x-paystack-signature"))) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const event = JSON.parse(raw);
  if (event.event === "charge.success") {
    await markPaid(event.data.reference, event.data.amount);
  }
  return NextResponse.json({ received: true });
}
