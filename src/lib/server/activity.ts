import { createHash } from "crypto";
import { count, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { redis } from "@/lib/redis";
import { activityKey, mergeActivity, type Activity } from "@/lib/activity";

/** The device behind an "Authorization: Bearer <key>" header. */
export async function deviceFromRequest(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
  if (!token) return null;
  const [device] = await db
    .select({ id: schema.activityDevices.id, userId: schema.activityDevices.userId, source: schema.activityDevices.source, username: schema.users.username })
    .from(schema.activityDevices)
    .innerJoin(schema.users, eq(schema.users.id, schema.activityDevices.userId))
    .where(eq(schema.activityDevices.tokenHash, createHash("sha256").update(token).digest("hex")))
    .limit(1);
  return device ?? null;
}

export async function hasActivityDevice(userId: number) {
  const [row] = await db.select({ n: count() }).from(schema.activityDevices).where(eq(schema.activityDevices.userId, userId));
  return row.n > 0;
}

export async function currentActivity(userId: number): Promise<Activity | null> {
  const [pc, web] = await redis.mget(activityKey(userId, "pc"), activityKey(userId, "web"));
  return mergeActivity(pc ? JSON.parse(pc) : null, web ? JSON.parse(web) : null);
}
