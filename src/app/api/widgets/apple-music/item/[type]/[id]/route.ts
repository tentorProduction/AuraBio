import { NextRequest, NextResponse } from "next/server";
import { widgetRateLimit } from "@/lib/widget-guard";
import { withWidgetCache, widgetCacheKey, WIDGET_EDGE_CACHE } from "@/lib/widget-cache";
import { FETCH_TIMEOUT_MS } from "@/lib/widget-image-proxy";
import { readBoundedText } from "@/lib/bounded-html";
import {
  type AppleMusicItemData,
  type AppleMusicItemType,
  type ITunesResult,
  isValidAppleMusicId,
  itemFromLookup,
} from "@/lib/apple-music";

const LOOKUP_URL = "https://itunes.apple.com/lookup";

const CRAWLER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

const APPLE_MUSIC_TYPES: AppleMusicItemType[] = ["track", "album", "artist"];

async function fetchArtistArtwork(artistPageUrl: string): Promise<string | null> {
  try {
    const res = await fetch(artistPageUrl, {
      headers: CRAWLER_HEADERS,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });

    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      return null;
    }

    const html = await readBoundedText(res);
    if (!html) return null;

    const match = /<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i.exec(html);
    const url = match?.[1]?.replace(/&amp;/g, "&").trim();
    return url && url.startsWith("https://") ? url : null;
  } catch (err) {
    console.warn(
      "[Apple Music] Artist artwork lookup failed:",
      err instanceof Error ? err.message : err
    );
    return null;
  }
}

async function lookupOnce(id: string, country: string): Promise<ITunesResult | null> {
  const res = await fetch(
    `${LOOKUP_URL}?id=${encodeURIComponent(id)}&country=${country}&limit=1`,
    {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    await res.body?.cancel().catch(() => {});
    return null;
  }

  const json = (await res.json()) as { results?: ITunesResult[] };
  const result = Array.isArray(json.results) ? json.results[0] : null;
  return result || null;
}

async function lookup(id: string): Promise<ITunesResult | null> {
  const countries = ["us", "in"];

  for (const country of countries) {
    try {
      const result = await lookupOnce(id, country);
      if (result) return result;
    } catch (err) {
      console.warn(
        "[Apple Music] Lookup failed:",
        err instanceof Error ? err.message : err
      );
    }
  }

  return null;
}

async function fetchAppleMusicItem(type: AppleMusicItemType, id: string): Promise<AppleMusicItemData | null> {
  const result = await lookup(id);
  const item = result && itemFromLookup(type, id, result);
  if (item?.type === "artist") item.imageUrl = await fetchArtistArtwork(item.externalUrl);
  return item;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ type: string; id: string }> }
) {
  try {
    const limited = await widgetRateLimit(req, "apple_music_item");
    if (limited) return limited;

    const { type, id } = await params;
    const cleanType = (type || "").toLowerCase();
    const cleanId = (id || "").trim();

    if (!APPLE_MUSIC_TYPES.includes(cleanType as AppleMusicItemType)) {
      return NextResponse.json(
        { ok: false, error: "Invalid Apple Music resource type" },
        { status: 400 }
      );
    }

    if (!isValidAppleMusicId(cleanId)) {
      return NextResponse.json(
        { ok: false, error: "Invalid Apple Music identifier" },
        { status: 400 }
      );
    }

    const itemType = cleanType as AppleMusicItemType;

    const data = await withWidgetCache(
      widgetCacheKey("apple-music", itemType, cleanId),
      () => fetchAppleMusicItem(itemType, cleanId)
    );

    if (!data) {
      return NextResponse.json(
        { ok: false, error: `Apple Music ${itemType} not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, data }, WIDGET_EDGE_CACHE);
  } catch (err) {
    console.error("[Apple Music Lookup Error]", err);
    return NextResponse.json({ ok: false, error: "Internal server error" }, { status: 500 });
  }
}
