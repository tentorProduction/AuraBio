import "server-only";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { BADGE_ROLE_MAP } from "@/lib/badge-roles";
import { purgeCloudflareProfileCache } from "@/lib/cloudflare";
import { fieldsForPlan, revokeFieldsForPlan, getPlan, isCurrency, type Currency, type Plan } from "@/lib/payments/plans";
import { processPaymentEventOnce } from "@/lib/payments/idempotency";
import { notifyPremiumPurchase, type Gateway } from "@/lib/notify/discord";
import type { RazorpayOrder } from "@/lib/payments/razorpay";

export async function fulfillRazorpayOrder(order: RazorpayOrder, paymentId: string): Promise<boolean> {
  const plan = getPlan(order.notes?.plan);
  const userId = Number(order.notes?.userId);
  if (!plan || !Number.isInteger(userId) || userId <= 0) return false;
  if (!isCurrency(order.currency)) return false;
  const price = plan.prices[order.currency as Currency];
  if (order.amount !== price.amount || order.status !== "paid") return false;

  await fulfillPayment({ provider: "razorpay", paymentId, userId, plan, amount: price.display, currency: order.currency });
  return true;
}

interface Payment {
  provider: Gateway;
  paymentId: string;
  userId: number;
  plan: Plan;
  amount: string;
  currency: string;
}

/** Gives the plan once per payment, however often the provider reports it. */
export async function fulfillPayment({ provider, paymentId, userId, plan, amount, currency }: Payment): Promise<void> {
  const processed = await processPaymentEventOnce(
    { provider, eventId: paymentId, userId, plan: plan.tag },
    db.update(schema.users).set(fieldsForPlan(plan)).where(eq(schema.users.id, userId)),
  );
  if (!processed) return;
  await grantPlanPerks(userId, plan);

  try {
    const [row] = await db
      .select({ username: schema.users.username, email: schema.users.email })
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);
    await notifyPremiumPurchase({ gateway: provider, product: plan.name, userId, username: row?.username, email: row?.email, amount, currency });
  } catch (err) {
    console.error(`[payments] ${provider} notify failed:`, err);
  }
}

/** Takes back what a payment bought. Unknown payments are ignored. */
export async function revokePayment(provider: Gateway, paymentId: string): Promise<void> {
  const events = schema.processedPaymentEvents;
  const [bought] = await db
    .select({ userId: events.userId, plan: events.plan })
    .from(events)
    .where(and(eq(events.provider, provider), eq(events.eventId, paymentId)))
    .limit(1);
  const plan = getPlan(bought?.plan);
  if (!plan || !bought?.userId) return;
  await processPaymentEventOnce(
    { provider, eventId: `refund:${paymentId}`, userId: bought.userId },
    db.update(schema.users).set(revokeFieldsForPlan(plan)).where(eq(schema.users.id, bought.userId)),
  );
}

export async function grantPlanPerks(userId: number, plan: Plan): Promise<void> {
  const badgeId = plan.badgeId;
  if (badgeId) {
    try {
      await db
        .insert(schema.userBadges)
        .values({ userId, badgeId, equipped: false, equippedAt: null })
        .onConflictDoNothing();
    } catch (err) {
      console.error(`[payments] badge grant (${badgeId}) failed:`, err);
    }
  }

  const [user] = await db
    .select({ username: schema.users.username, discordId: schema.users.discordId })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);

  const roleId = badgeId ? BADGE_ROLE_MAP[badgeId] : undefined;
  const botToken = process.env.DISCORD_BOT_TOKEN;
  const guildId = process.env.DISCORD_GUILD_ID;
  if (user?.discordId && roleId && botToken && guildId) {
    try {
      await fetch(`https://discord.com/api/v10/guilds/${guildId}/members/${user.discordId}/roles/${roleId}`, {
        method: "PUT",
        headers: { Authorization: `Bot ${botToken}` },
        signal: AbortSignal.timeout(8000),
      });
    } catch (err) {
      console.error(`[payments] discord role (${badgeId}) failed:`, err);
    }
  }

  if (user?.username) await purgeCloudflareProfileCache(user.username);
}
