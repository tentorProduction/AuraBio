/** The longest side a picture is stored at. Cursors, songs and CVs are sent as they are. */
const SIDES = { avatar: 512, background: 1920, banner: 1600, embed: 1200, artwork: 800, badge: 256, "link-icon": 256, favicon: 256 };
export type AssetType = keyof typeof SIDES | "cursor" | "track" | "cv";

/** Pictures are shrunk before they are sent, so a big photo from a phone is fine. */
export const PICTURE_MB = 30;
export const isGif = (file: File) => file.type === "image/gif";
export const isPicture = (file: File) => /^image\/(png|jpeg|webp|gif|avif)$/.test(file.type);

async function isAnimated(file: File): Promise<boolean> {
  if (isGif(file)) return true;
  if (file.type !== "image/webp") return false;
  const head = new Uint8Array(await file.slice(0, 21).arrayBuffer());
  return String.fromCharCode(...head.slice(12, 16)) === "VP8X" && (head[20] & 2) !== 0;
}

/** Makes a still picture smaller in size and in bytes. Moving pictures stay as they are, or they would stop moving. */
async function shrink(file: File, type: AssetType): Promise<File> {
  if (type === "cursor" || type === "track" || type === "cv" || (await isAnimated(file))) return file;
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, SIDES[type] / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const encode = (mime: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, mime, 0.82));

  // Link previews must be JPEG. Safari cannot write WebP and gives a PNG back, so photos become JPEG there.
  let small = await encode(type === "embed" ? "image/jpeg" : "image/webp");
  if (small?.type === "image/png" && file.type === "image/jpeg") small = await encode("image/jpeg");
  if (!small || (small.size >= file.size && scale === 1 && file.type !== "image/avif" && type !== "embed")) return file;
  return new File([small], `picture.${small.type.split("/")[1]}`, { type: small.type });
}

/** Shrinks, sends and gives the address of the stored file. Throws with a message a member can read. */
export async function uploadFile(file: File, type: AssetType): Promise<string> {
  const form = new FormData();
  form.append("fileToUpload", await shrink(file, type).catch(() => file));
  form.append("assetType", type);
  const res = await fetch("/api/upload", { method: "POST", body: form, signal: AbortSignal.timeout(180_000) });
  const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!res.ok || !data?.url) throw new Error(data?.error || "Upload failed. Please try again.");
  return data.url;
}
