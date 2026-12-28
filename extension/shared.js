export const SITE = "https://aurabio.app";

/** The only sites the extension can see. `tidy` turns the tab's title into what the page shows. */
export const SITES = {
  "www.youtube.com": { app: "youtube", name: "YouTube", tidy: (t) => t.replace(/^\(\d+\+?\)\s*/, "").replace(/ - YouTube$/, "") },
  "music.youtube.com": { app: "youtubemusic", name: "YouTube Music", song: true, tidy: (t) => t.replace(/ [-|] YouTube Music$/, "") },
  "open.spotify.com": { app: "spotify", name: "Spotify", song: true, tidy: (t) => t.replace(/ \| Spotify$/, "").replace(" • ", " - ") },
  "soundcloud.com": { app: "soundcloud", name: "SoundCloud", song: true, tidy: (t) => t.replace(/^Stream /, "").replace(/ \| Listen online.*$/, "") },
  "www.twitch.tv": { app: "twitch", name: "Twitch", tidy: (t) => t.replace(/ - Twitch$/, "") },
  "www.netflix.com": { app: "netflix", name: "Netflix", tidy: (t) => t.replace(/ ?[-|]? ?Netflix$/, "") },
  "www.primevideo.com": { app: "primevideo", name: "Prime Video", tidy: (t) => t.replace(/^Prime Video: /, "") },
  "www.crunchyroll.com": { app: "crunchyroll", name: "Crunchyroll", tidy: (t) => t.replace(/ - Watch on Crunchyroll$/, "") },
};

export const DEFAULTS = { token: null, pending: null, username: "", paused: false, titles: true, off: [], now: null, problem: "" };

export async function api(method, token, body) {
  const response = await fetch(`${SITE}/api/activity`, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body && { "content-type": "application/json" }) },
    body: body && JSON.stringify(body),
    credentials: "omit",
  }).catch(() => null);
  return { status: response?.status ?? 0, data: await response?.json().catch(() => null) };
}

/** The message for a playing tab, or null when it is not one of our sites. */
export function describe(tab, { titles, off }) {
  let host;
  try {
    host = new URL(tab.url).hostname;
  } catch {
    return null;
  }
  const site = SITES[host];
  if (!site || off.includes(host)) return null;
  const detail = titles ? site.tidy(tab.title ?? "").trim() : "";
  return { app: site.app, name: site.name, ...(detail && detail !== site.name && { detail }) };
}
