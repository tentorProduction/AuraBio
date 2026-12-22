const PUBLIC_MEDIA_HOSTS = new Set(["cdn.aurabio.app", "host.aurabio.app"]);

export function isHostedMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    return PUBLIC_MEDIA_HOSTS.has(new URL(url).hostname.toLowerCase());
  } catch {
    return false;
  }
}
