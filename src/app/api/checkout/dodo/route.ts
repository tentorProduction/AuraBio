import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth/session";
import { getUserById } from "@/lib/features/users/db";
import { SITE_CONFIG } from "@/lib/config";
import { createDodoCheckout, dodoPlans } from "@/lib/payments/dodo";
import { getPlan, ownsPlan, type PlanTag } from "@/lib/payments/plans";
import { checkoutOrderRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/server/security/ip";

const PATHS: Record<PlanTag, string> = {
  premium_lifetime: "/checkout",
  image_host_lifetime: "/checkout/image-host",
  verified_lifetime: "/checkout/verified",
  donator_lifetime: "/checkout/donator",
  badge_token: "/checkout/badge-token",
  alias_token: "/checkout/alias-token",
  domain_token: "/checkout/domain-token",
};

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? await getUserById(userId) : null;
  if (!user) return fail("Please sign in to continue.", 401);

  const rate = await checkoutOrderRateLimit(user.id, getClientIp(request.headers));
  if (!rate.ok) return fail("Too many checkout attempts. Please wait a moment and try again.", 429);

  const body = await request.json().catch(() => null);
  const plan = typeof body?.plan === "string" ? getPlan(body.plan) : null;
  if (!plan) return fail("Invalid request.", 400);
  if (ownsPlan(user, plan)) return fail(`You already have ${plan.name}.`, 409);
  if (!dodoPlans(user.role === "admin").includes(plan.tag)) return fail(`${plan.name} is not available in your region yet.`, 503);

  try {
    const url = await createDodoCheckout({
      userId: user.id,
      plan: plan.tag,
      returnUrl: SITE_CONFIG.url.replace(/\/$/, "") + PATHS[plan.tag],
      email: user.email ?? undefined,
    });
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[checkout/dodo]", err);
    return fail("Could not start checkout. Please try again.", 502);
  }
}
