import { NextRequest, NextResponse } from "next/server";
import { widgetRateLimit } from "@/lib/widget-guard";
import { getSessionUserId } from "@/lib/auth/session";
import { findSongs } from "@/lib/audius";

export async function GET(req: NextRequest) {
  const limited = await widgetRateLimit(req, "music_search", 120);
  if (limited) return limited;
  if (!(await getSessionUserId())) return NextResponse.json({ ok: false, error: "Sign in first." }, { status: 401 });

  try {
    const results = await findSongs((req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100));
    return NextResponse.json({ ok: true, results }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch (error) {
    console.error("[music] search failed:", error);
    return NextResponse.json({ ok: false, error: "The song list is not answering. Try again in a minute." }, { status: 502 });
  }
}
