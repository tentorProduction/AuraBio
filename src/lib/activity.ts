/** What a person is doing right now, sent by the Windows app ("pc") and the browser extension ("web"). */
export type ActivitySource = "pc" | "web";

export interface Activity {
  /** Short id such as "vscode"; picks the icon. */
  app: string;
  name: string;
  detail?: string;
  music?: string;
  /** Start time in milliseconds. */
  since: number;
}

/** A device goes quiet this long after its last message. Clients repeat theirs every two minutes. */
export const ACTIVITY_TTL_SECONDS = 300;

export const MAX_ACTIVITY_DEVICES = 5;

export const activityKey = (userId: number, source: ActivitySource) => `activity:${userId}:${source}`;

/** The first characters of a device id, shown on both sides so people can compare them. */
export const matchCode = (device: string) => `${device.slice(0, 3)}-${device.slice(3, 6)}`.toUpperCase();

const ICONS: Record<string, string> = {
  vscode: "vscode-icons:file-type-vscode",
  cursor: "simple-icons:cursor",
  visualstudio: "devicon:visualstudio",
  jetbrains: "devicon:jetbrains",
  androidstudio: "devicon:androidstudio",
  terminal: "mdi:console",
  figma: "devicon:figma",
  photoshop: "devicon:photoshop",
  illustrator: "devicon:illustrator",
  premiere: "devicon:premierepro",
  aftereffects: "devicon:aftereffects",
  davinci: "simple-icons:davinciresolve",
  blender: "devicon:blender",
  unity: "devicon:unity",
  unreal: "simple-icons:unrealengine",
  obs: "simple-icons:obsstudio",
  notion: "devicon:notion",
  obsidian: "devicon:obsidian",
  word: "vscode-icons:file-type-word",
  excel: "vscode-icons:file-type-excel",
  powerpoint: "vscode-icons:file-type-powerpoint",
  discord: "logos:discord-icon",
  telegram: "logos:telegram",
  slack: "logos:slack-icon",
  steam: "simple-icons:steam",
  epic: "simple-icons:epicgames",
  spotify: "logos:spotify-icon",
  vlc: "simple-icons:vlcmediaplayer",
  chrome: "logos:chrome",
  edge: "logos:microsoft-edge",
  firefox: "logos:firefox",
  brave: "logos:brave",
  opera: "logos:opera",
  valorant: "simple-icons:valorant",
  league: "simple-icons:leagueoflegends",
  counterstrike: "simple-icons:counterstrike",
  roblox: "simple-icons:roblox",
  minecraft: "mdi:minecraft",
  fortnite: "simple-icons:fortnite",
  youtube: "logos:youtube-icon",
  youtubemusic: "simple-icons:youtubemusic",
  soundcloud: "logos:soundcloud",
  twitch: "logos:twitch",
  netflix: "simple-icons:netflix",
  primevideo: "simple-icons:primevideo",
  crunchyroll: "simple-icons:crunchyroll",
  game: "mdi:controller",
};

export const activityIcon = (app: string) =>
  `/api/icons/svg?icon=${encodeURIComponent(Object.hasOwn(ICONS, app) ? ICONS[app] : "mdi:application-outline")}`;

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/[\p{Cc}\p{Cf}]/gu, "").trim().slice(0, max) : "";

/** Turns a device's message into something safe to store, or null when there is nothing to show. */
export function parseActivity(body: unknown): Activity | null {
  if (!body || typeof body !== "object") return null;
  const { app, name, detail, music, since } = body as Record<string, unknown>;
  const song = clean(music, 120);
  const title = clean(name, 60);
  if (!title && !song) return null;
  const started = Number(since);
  const now = Date.now();
  return {
    app: typeof app === "string" && /^[a-z0-9]{1,24}$/.test(app) ? app : "",
    name: title,
    detail: clean(detail, 120) || undefined,
    music: song || undefined,
    since: started > now - 48 * 3600_000 && started <= now ? started : now,
  };
}

const BROWSERS = new Set(["chrome", "edge", "firefox", "brave", "opera"]);

/** One card out of both sources: a video beats the bare browser, and otherwise plays along as the second line. */
export function mergeActivity(pc: Activity | null, web: Activity | null): Activity | null {
  if (!pc || !web) return pc ?? web;
  if (!pc.name || BROWSERS.has(pc.app)) return { ...web, music: web.music ?? pc.music };
  return { ...pc, music: pc.music ?? web.music ?? web.detail };
}
