const PUBLIC_MEDIA_HOSTS = new Set(["cdn.aurabio.app", "host.aurabio.app"]);

/** The fixed address that plays an Audius song. It forwards to whichever server holds the file. */
export const audiusStreamUrl = (id: string) => `https://api.audius.co/v1/tracks/${id}/stream?app_name=AuraBio`;

const AUDIUS_STREAM = /^https:\/\/api\.audius\.co\/v1\/tracks\/[A-Za-z0-9]{1,16}\/stream\?app_name=AuraBio$/;

export function isHostedMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (AUDIUS_STREAM.test(url)) return true;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    return PUBLIC_MEDIA_HOSTS.has(new URL(url).hostname.toLowerCase());
  } catch {
    return false;
  }
}
