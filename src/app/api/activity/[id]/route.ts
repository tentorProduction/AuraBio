import { NextRequest, NextResponse } from "next/server";
import { widgetRateLimit } from "@/lib/widget-guard";
import { currentActivity } from "@/lib/server/activity";

/** Public: the card on a profile page asks this every 20 seconds. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const limited = await widgetRateLimit(request, "activity");
  if (limited) return limited;
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  return NextResponse.json({ activity: await currentActivity(id) }, { headers: { "Cache-Control": "no-store" } });
}
