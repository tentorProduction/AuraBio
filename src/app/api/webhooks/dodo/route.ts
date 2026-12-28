import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/features/users/db";
import { dodoAllows, dodoPlan, verifyDodoWebhook } from "@/lib/payments/dodo";
import { fulfillPayment, revokePayment } from "@/lib/payments/fulfill";

interface DodoEvent {
  type?: string;
  data?: {
    payment_id?: string;
    is_partial?: boolean;
    metadata?: Record<string, string>;
    product_cart?: { product_id?: string }[] | null;
    total_amount?: number;
    currency?: string;
  };
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  if (!verifyDodoWebhook(body, request.headers)) return NextResponse.json({ error: "Invalid signature." }, { status: 401 });

  let event: DodoEvent;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const { type, data } = event;
  const paymentId = data?.payment_id;
  if (!paymentId) return NextResponse.json({ received: true });

  try {
    // A part refund keeps the plan.
    if ((type === "refund.succeeded" && !data.is_partial) || type === "dispute.lost" || type === "dispute.accepted") {
      await revokePayment("dodo", paymentId);
    } else if (type === "payment.succeeded") {
      const plan = dodoPlan(data.product_cart?.[0]?.product_id);
      const userId = Number(data.metadata?.userId);
      const user = Number.isInteger(userId) && userId > 0 ? await getUserById(userId) : null;
      if (!plan || !user || !dodoAllows(user.role === "admin")) {
        console.error(`[webhooks/dodo] payment ${paymentId} has no plan or member to give it to`);
      } else {
        await fulfillPayment({
          provider: "dodo",
          paymentId,
          userId,
          plan,
          amount: ((data.total_amount ?? 0) / 100).toFixed(2),
          currency: data.currency ?? "",
        });
      }
    }
  } catch (err) {
    console.error("[webhooks/dodo] failed to process event:", err);
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
