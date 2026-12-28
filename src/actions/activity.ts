"use server";

import { and, count, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { redis } from "@/lib/redis";
import { getSessionUserId } from "@/lib/auth/session";
import { accountActionRateLimit } from "@/lib/rate-limit";
import { UserFacingError, duplicateKey } from "@/lib/errors";
import { getUserById } from "@/lib/features/users/db";
import { revalidateProfile } from "@/app/[username]/profile-data";
import { purgeCloudflareProfileCache } from "@/lib/cloudflare";
import { MAX_ACTIVITY_DEVICES, activityKey } from "@/lib/activity";

type Result = { ok: true } | { ok: false; error: string };

async function run(work: (userId: number) => Promise<void>): Promise<Result> {
  try {
    const userId = await getSessionUserId();
    if (!userId) throw new UserFacingError("Please sign in again.");
    if (!(await accountActionRateLimit(userId)).ok) throw new UserFacingError("You're doing that too fast. Please wait a bit.");
    await work(userId);
    // The page shows the card only while a device is connected.
    const user = await getUserById(userId);
    if (user) {
      revalidateProfile(user.username);
      await purgeCloudflareProfileCache(user.username);
    }
    return { ok: true };
  } catch (err) {
    if (err instanceof UserFacingError) return { ok: false, error: err.message };
    if (duplicateKey(err) !== null) return { ok: false, error: "This device is already connected." };
    console.error("[activity] action failed:", err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/** `device` is the SHA-256 of a key that only the app or extension knows. */
export async function connectDevice(device: string, source: string): Promise<Result> {
  return run(async (userId) => {
    if (typeof device !== "string" || !/^[0-9a-f]{64}$/.test(device) || (source !== "pc" && source !== "web")) {
      throw new UserFacingError("This link is broken. Press Connect in the app again.");
    }
    const [{ n }] = await db.select({ n: count() }).from(schema.activityDevices).where(eq(schema.activityDevices.userId, userId));
    if (n >= MAX_ACTIVITY_DEVICES) throw new UserFacingError(`You can connect ${MAX_ACTIVITY_DEVICES} devices. Remove one first.`);
    await db.insert(schema.activityDevices).values({ userId, tokenHash: device, source });
  });
}

export async function removeDevice(id: number): Promise<Result> {
  return run(async (userId) => {
    const d = schema.activityDevices;
    const [gone] = await db.delete(d).where(and(eq(d.id, Number(id)), eq(d.userId, userId))).returning({ source: d.source });
    if (!gone) throw new UserFacingError("Device not found.");
    await redis.del(activityKey(userId, gone.source));
  });
}
