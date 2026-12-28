export type AppleMusicItemType = "track" | "album" | "artist";

export interface AppleMusicItemData {
  type: AppleMusicItemType;
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  externalUrl: string;
  artistName: string;
  albumName: string | null;
  trackCount: number;
  trackNumber: number | null;
  releaseYear: string | null;
  genre: string | null;
}

export interface ParsedAppleMusicInput {
  type: AppleMusicItemType | null;
  id: string;
}

const BARE_ID_RE = /^\d{3,20}$/;
const ID_PATH_RE = /\/(\d{3,20})(?=[/?#]|$)/g;
const TYPE_RE = /music\.apple\.com\/(?:[a-z]{2}\/)?(album|song|artist)\//i;

export function isValidAppleMusicId(input: string): boolean {
  return BARE_ID_RE.test(input);
}

export function parseAppleMusicInput(raw: string): ParsedAppleMusicInput {
  const value = (raw || "").trim();
  if (!value) return { type: null, id: "" };

  if (BARE_ID_RE.test(value)) return { type: null, id: value };
  if (/^id\d{3,20}$/i.test(value)) return { type: null, id: value.slice(2) };

  const trackParam = /[?&]i=(\d{3,20})/.exec(value);
  if (trackParam) return { type: "track", id: trackParam[1] };

  const typeMatch = TYPE_RE.exec(value);
  const type: AppleMusicItemType | null = typeMatch
    ? typeMatch[1].toLowerCase() === "song"
      ? "track"
      : (typeMatch[1].toLowerCase() as AppleMusicItemType)
    : null;

  const matches = Array.from(value.matchAll(ID_PATH_RE));
  const id = matches.length > 0 ? matches[matches.length - 1][1] : "";

  return { type, id };
}

export function cleanAppleMusicInput(raw: string): string {
  return parseAppleMusicInput(raw).id;
}

export function appleMusicTypeFromWidgetType(
  widgetType: string | undefined | null
): AppleMusicItemType {
  if (widgetType === "apple-music-album") return "album";
  if (widgetType === "apple-music-artist") return "artist";
  return "track";
}

export interface ITunesResult {
  wrapperType?: string;
  artistName?: string;
  artistId?: number;
  artistLinkUrl?: string;
  collectionId?: number;
  collectionName?: string;
  trackId?: number;
  trackName?: string;
  trackNumber?: number;
  trackCount?: number;
  primaryGenreName?: string;
  releaseDate?: string;
  artworkUrl100?: string;
  collectionViewUrl?: string;
  trackViewUrl?: string;
}

function upscaleArtwork(url: string | undefined | null): string | null {
  if (!url || typeof url !== "string") return null;
  const scaled = url.replace(/\/\d+x\d+[a-z]*\.(jpg|jpeg|png|webp)$/i, "/600x600bb.$1");
  return scaled.startsWith("https://") ? scaled : null;
}

function releaseYear(value: string | undefined): string | null {
  if (!value) return null;
  const year = value.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : null;
}

/** Turns one iTunes lookup result into what the widget shows. */
export function itemFromLookup(type: AppleMusicItemType, id: string, result: ITunesResult): AppleMusicItemData | null {
  const wrapper = result.wrapperType;

  if (type === "artist" && wrapper !== "artist") return null;
  if (type === "album" && wrapper !== "collection") return null;
  if (type === "track" && wrapper !== "track") return null;

  if (type === "artist") {
    const artistName = result.artistName || "";
    const externalUrl = (result.artistLinkUrl || "").replace(/\?uo=\d+$/, "") ||
      `https://music.apple.com/us/artist/${encodeURIComponent(artistName)}/${id}`;

    return {
      type: "artist",
      id: String(result.artistId ?? id),
      title: artistName,
      subtitle: result.primaryGenreName || "Apple Music Artist",
      imageUrl: null,
      externalUrl,
      artistName,
      albumName: null,
      trackCount: 0,
      trackNumber: null,
      releaseYear: null,
      genre: result.primaryGenreName || null,
    };
  }

  if (type === "album") {
    const artistName = result.artistName || "";
    const title = result.collectionName || "";

    return {
      type: "album",
      id: String(result.collectionId ?? id),
      title,
      subtitle: artistName || "Apple Music Album",
      imageUrl: upscaleArtwork(result.artworkUrl100),
      externalUrl:
        result.collectionViewUrl ||
        `https://music.apple.com/us/album/${encodeURIComponent(title)}/${id}`,
      artistName,
      albumName: title || null,
      trackCount: Number(result.trackCount) || 0,
      trackNumber: null,
      releaseYear: releaseYear(result.releaseDate),
      genre: result.primaryGenreName || null,
    };
  }

  const artistName = result.artistName || "";
  const title = result.trackName || "";

  return {
    type: "track",
    id: String(result.trackId ?? id),
    title,
    subtitle: artistName || "Apple Music Track",
    imageUrl: upscaleArtwork(result.artworkUrl100),
    externalUrl:
      result.trackViewUrl ||
      `https://music.apple.com/us/song/${encodeURIComponent(title)}/${id}`,
    artistName,
    albumName: result.collectionName || null,
    trackCount: Number(result.trackCount) || 0,
    trackNumber: Number(result.trackNumber) || null,
    releaseYear: releaseYear(result.releaseDate),
    genre: result.primaryGenreName || null,
  };
}
