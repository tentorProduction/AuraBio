import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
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

export async function GET(request: NextRequest) {
  const device = await authorize(request);
  return device instanceof NextResponse ? device : NextResponse.json({ username: device.username });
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
