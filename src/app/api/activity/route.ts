import { NextRequest, NextResponse } from "next/server";
import { and, eq, gte } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { redis } from "@/lib/redis";
import { checkRateLimit, ipBucket } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/server/security/ip";
import { deviceFromRequest } from "@/lib/server/activity";
import { ACTIVITY_TTL_SECONDS, activityKey, parseActivity } from "@/lib/activity";
import { revalidateProfile } from "@/app/[username]/profile-data";

const MAX_BODY = 2000;

/** Finds the device, or answers for the caller. 401 means "not connected": clients wait for it to change. */
async function authorize(request: NextRequest) {
  const bucket = ipBucket("activity:ip", getClientIp(request.headers), 120);
  const rate = await checkRateLimit(bucket.key, bucket.max, 60);
  if (!rate.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  }
  return (await deviceFromRequest(request)) ?? NextResponse.json({ error: "Not connected" }, { status: 401 });
}

/** Who is connected, and the numbers the app shows on its home screen. */
export async function GET(request: NextRequest) {
  const device = await authorize(request);
  if (device instanceof NextResponse) return device;
  const day = (ago: number) => new Date(Date.now() - ago * 86400_000).toISOString().slice(0, 10);
  const [[user], days] = await Promise.all([
    db.select({ views: schema.users.views, likes: schema.users.likesCount }).from(schema.users).where(eq(schema.users.id, device.userId)).limit(1),
    db.select({ date: schema.profileViews.viewDate, count: schema.profileViews.count }).from(schema.profileViews)
      .where(and(eq(schema.profileViews.userId, device.userId), gte(schema.profileViews.viewDate, day(6)))),
  ]);
  const byDate = new Map(days.map((d) => [d.date.slice(0, 10), d.count]));
  const week = Array.from({ length: 7 }, (_, i) => byDate.get(day(6 - i)) ?? 0);
  return NextResponse.json({ username: device.username, views: user?.views ?? 0, likes: user?.likes ?? 0, today: week[6], week });
}

/** Sets what this device shows. An empty object clears it. */
export async function POST(request: NextRequest) {
  const device = await authorize(request);
  if (device instanceof NextResponse) return device;

  const text = await request.text();
  if (text.length > MAX_BODY) return NextResponse.json({ error: "Too long" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const activity = parseActivity(body);
  const key = activityKey(device.userId, device.source);
  if (activity) await redis.set(key, JSON.stringify(activity), "EX", ACTIVITY_TTL_SECONDS);
  else await redis.del(key);
  return NextResponse.json({ ok: true });
}

/** Disconnects the device that asks. */
export async function DELETE(request: NextRequest) {
  const device = await authorize(request);
  if (device instanceof NextResponse) return device;
  await db.delete(schema.activityDevices).where(eq(schema.activityDevices.id, device.id));
  await redis.del(activityKey(device.userId, device.source));
  revalidateProfile(device.username);
  return NextResponse.json({ ok: true });
}
