import "server-only";
import { audiusStreamUrl } from "@/lib/media-hosts";

/** Songs come from Audius: free, no key, put there by the artists. We keep the link, never the song. */
const API = "https://api.audius.co/v1/tracks";
const LONGEST_SECONDS = 15 * 60;

type AudiusTrack = {
  id: string;
  title: string;
  duration: number;
  user: { name: string };
  artwork: { "480x480"?: string; mirrors?: string[] } | null;
  is_streamable: boolean;
  is_stream_gated: boolean;
  is_delete: boolean;
};

export const isAudiusId = (id: string) => /^[A-Za-z0-9]{1,16}$/.test(id);

async function ask<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API}${path}${path.includes("?") ? "&" : "?"}app_name=AuraBio`, { signal: AbortSignal.timeout(10_000) });
  if (res.ok) return ((await res.json()) as { data: T }).data;
  await res.body?.cancel();
  if (res.status === 404) return null;
  throw new Error(`Audius answered ${res.status}`);
}

const playable = (t: AudiusTrack) => t.is_streamable && !t.is_stream_gated && !t.is_delete;

const toTrack = (t: AudiusTrack) => ({
  id: t.id,
  title: t.title.trim().slice(0, 200) || "Untitled",
  artist: t.user.name.trim().slice(0, 200) || "Unknown artist",
  album: null,
  duration: t.duration || null,
  streamUrl: audiusStreamUrl(t.id),
});

/** Songs that match, or what is popular this week when nothing is typed. */
export async function findSongs(query: string) {
  const found = await ask<AudiusTrack[]>(query ? `/search?query=${encodeURIComponent(query)}&limit=20` : "/trending?limit=20");
  return (found ?? [])
    .filter((t) => playable(t) && t.duration <= LONGEST_SECONDS)
    .slice(0, 6)
    .map((t) => ({ ...toTrack(t), artwork: t.artwork ? `/api/music/artwork?id=${t.id}` : null }));
}

export async function getSong(id: string) {
  const track = await ask<AudiusTrack>(`/${id}`);
  return track && playable(track) ? toTrack(track) : null;
}

export async function getSongCover(id: string): Promise<{ data: Buffer; mime: string } | null> {
  const track = await ask<AudiusTrack>(`/${id}`);
  const url = track?.artwork?.["480x480"];
  if (!url?.startsWith("https://")) return null;
  // Several servers hold the same picture and some of them are often down: the first answer wins.
  const path = new URL(url).pathname;
  const copies = [url, ...(track?.artwork?.mirrors ?? []).slice(0, 3).filter((m) => m.startsWith("https://")).map((m) => new URL(path, m).href)];
  const done = new AbortController();
  const signal = AbortSignal.any([done.signal, AbortSignal.timeout(8_000)]);
  const load = async (copy: string) => {
    const res = await fetch(copy, { signal });
    const mime = res.headers.get("content-type")?.split(";")[0].trim() ?? "";
    const data = Buffer.from(await res.arrayBuffer());
    if (!res.ok || !/^image\/(png|jpeg|webp)$/.test(mime) || !data.length || data.length > 2 * 1024 * 1024) throw new Error("no picture");
    return { data, mime };
  };
  const cover = await Promise.any(copies.map(load)).catch(() => null);
  done.abort();
  return cover;
}

/** Timed lyrics from LRCLIB, a free public library. Many songs have none. */
export async function getSongLyrics(title: string, artist: string, duration: number | null) {
  const query = new URLSearchParams({ track_name: title, artist_name: artist, ...(duration ? { duration: String(duration) } : {}) });
  const res = await fetch(`https://lrclib.net/api/get?${query}`, { signal: AbortSignal.timeout(6_000) }).catch(() => null);
  if (!res?.ok) {
    await res?.body?.cancel();
    return null;
  }
  const { syncedLyrics } = (await res.json()) as { syncedLyrics?: string | null };
  return syncedLyrics || null;
}
