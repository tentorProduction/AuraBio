"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { revalidateProfile } from "@/app/[username]/profile-data";
import { getAdmin } from "@/lib/auth/admin";
import { purgeCloudflareProfileCache } from "@/lib/cloudflare";
import { db, schema } from "@/lib/db";
import { grantPlanPerks } from "@/lib/payments/fulfill";
import { DONATOR_PLAN_TAG, IMAGE_HOST_PLAN_TAG, PREMIUM_PLAN_TAG, VERIFIED_PLAN_TAG, fieldsForPlan, getPlan, revokeFieldsForPlan } from "@/lib/payments/plans";

const SWITCHABLE: string[] = [PREMIUM_PLAN_TAG, VERIFIED_PLAN_TAG, DONATOR_PLAN_TAG, IMAGE_HOST_PLAN_TAG];

/** Gives or takes away something a member would otherwise buy. */
export async function setMemberPlan(userId: number, tag: string, on: boolean): Promise<{ ok: boolean; error?: string }> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, error: "Only an admin can do this." };
  const plan = SWITCHABLE.includes(tag) ? getPlan(tag) : null;
  if (!plan || !Number.isInteger(userId) || typeof on !== "boolean") return { ok: false, error: "That change is not possible." };
  try {
    const [member] = await db.update(schema.users).set(on ? fieldsForPlan(plan) : revokeFieldsForPlan(plan)).where(eq(schema.users.id, userId)).returning({ username: schema.users.username });
    if (!member) return { ok: false, error: "This member no longer exists." };
    console.info(`[admin] ${admin.id} set ${tag}=${on} for ${userId}`);
    if (on) await grantPlanPerks(userId, plan);
    else await purgeCloudflareProfileCache(member.username);
    revalidateProfile(member.username);
    revalidatePath("/dashboard/admin");
    return { ok: true };
  } catch (err) {
    console.error("[admin] change failed:", err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
