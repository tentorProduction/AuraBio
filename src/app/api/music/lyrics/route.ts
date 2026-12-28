import { NextRequest, NextResponse } from "next/server";
import { widgetRateLimit } from "@/lib/widget-guard";
import { getSessionUserId } from "@/lib/auth/session";
import { getSongLyrics } from "@/lib/audius";
import { parseLRC } from "@/components/dashboard/music/lrc";

export async function GET(req: NextRequest) {
  const limited = await widgetRateLimit(req, "music_lyrics", 120);
  if (limited) return limited;
  if (!(await getSessionUserId())) return NextResponse.json({ ok: false, error: "Sign in first." }, { status: 401 });

  const p = req.nextUrl.searchParams;
  const title = (p.get("title") ?? "").trim().slice(0, 200);
  const artist = (p.get("artist") ?? "").trim().slice(0, 200);
  const lyrics = title && artist ? await getSongLyrics(title, artist, Number(p.get("duration")) || null) : null;
  return NextResponse.json({ ok: true, lines: lyrics ? parseLRC(lyrics) : [] }, { headers: { "Cache-Control": "private, max-age=3600" } });
}
