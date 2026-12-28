import crypto from "crypto";
import { PLAN_TAGS, getPlan, type Plan, type PlanTag } from "@/lib/payments/plans";

const isLive = () => process.env.DODO_MODE === "live";

/** DODO_PRODUCTS looks like "premium_lifetime=pdt_1,verified_lifetime=pdt_2". A plan left out is not sold. */
function products(): Map<string, string> {
  return new Map((process.env.DODO_PRODUCTS ?? "").split(",").map((pair) => pair.trim().split("=") as [string, string]));
}

/** Test cards are free money, so in test mode only admins can buy or receive a plan. */
export const dodoAllows = (isAdmin: boolean) => isLive() || isAdmin;

/** Without the webhook secret nobody would get what they paid for, so nothing is sold. */
export function dodoPlans(isAdmin = false): PlanTag[] {
  if (!process.env.DODO_API_KEY || !process.env.DODO_WEBHOOK_SECRET || !dodoAllows(isAdmin)) return [];
  const ids = products();
  return PLAN_TAGS.filter((tag) => ids.get(tag));
}

/** Always go by the product that was paid for: anyone can write their own metadata into a Dodo payment link. */
export function dodoPlan(productId: string | undefined): Plan | null {
  if (!productId) return null;
  return getPlan([...products()].find(([, id]) => id === productId)?.[0]);
}

export async function createDodoCheckout(params: { userId: number; plan: PlanTag; returnUrl: string; email?: string }): Promise<string> {
  const res = await fetch(`https://${isLive() ? "live" : "test"}.dodopayments.com/checkouts`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.DODO_API_KEY}`, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      product_cart: [{ product_id: products().get(params.plan), quantity: 1 }],
      return_url: params.returnUrl,
      metadata: { userId: String(params.userId) },
      ...(params.email ? { customer: { email: params.email } } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Dodo checkout failed: ${res.status} ${await res.text().catch(() => "")}`);
  const { checkout_url: url } = (await res.json()) as { checkout_url?: string | null };
  if (!url) throw new Error("Dodo checkout has no url");
  return url;
}

/** Standard Webhooks signature. Events older than 5 minutes are refused so they cannot be replayed. */
export function verifyDodoWebhook(body: string, headers: Headers): boolean {
  const secret = process.env.DODO_WEBHOOK_SECRET;
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signatures = headers.get("webhook-signature");
  if (!secret || !id || !timestamp || !signatures) return false;
  if (!(Math.abs(Date.now() / 1000 - Number(timestamp)) < 300)) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = crypto.createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
  return signatures.split(" ").some((part) => {
    const given = Buffer.from(part.replace(/^v1,/, ""), "base64");
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  });
}
