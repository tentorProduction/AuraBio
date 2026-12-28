import { NextRequest, NextResponse } from "next/server";
import { widgetRateLimit } from "@/lib/widget-guard";
import { getSessionUserId } from "@/lib/auth/session";
import { getSongCover, isAudiusId } from "@/lib/audius";

export async function GET(req: NextRequest) {
  const limited = await widgetRateLimit(req, "music_artwork", 120);
  if (limited) return limited;
  if (!(await getSessionUserId())) return NextResponse.json({ ok: false, error: "Sign in first." }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id") ?? "";
  const cover = isAudiusId(id) ? await getSongCover(id).catch(() => null) : null;
  if (!cover) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(cover.data), {
    headers: { "Content-Type": cover.mime, "Cache-Control": "private, max-age=86400" },
  });
}
