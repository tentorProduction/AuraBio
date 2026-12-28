import { NextResponse } from "next/server";
import "@/lib/net-fix";
import { getSessionUserId } from "@/lib/auth/session";
import { uploadRateLimit, uploadPreRateLimit } from "@/lib/rate-limit";
import { detectImageOrVideo, detectAudio, detectPdf } from "@/lib/media-signature";
import { getUserById } from "@/lib/features/users/db";
import { isPremiumActive } from "@/lib/premium";
import { PREMIUM_BACKGROUND_MB, storageConfigured, storageHasRoom, storagePut } from "@/lib/storage";

export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentLength = parseInt(req.headers.get("content-length") || "0", 10);
    if (contentLength > (PREMIUM_BACKGROUND_MB + 2) * 1024 * 1024) {
      return NextResponse.json({ error: `Payload too large. Maximum file size is ${PREMIUM_BACKGROUND_MB}MB.` }, { status: 413 });
    }

    const preRl = await uploadPreRateLimit(userId);
    if (!preRl.ok) {
      return NextResponse.json({ error: `Too many uploads. Please wait ${preRl.retryAfterSeconds} seconds before trying again.` }, { status: 429 });
    }

    const formData = await req.formData().catch(() => null);
    const file = formData?.get("fileToUpload");
    const assetType = formData?.get("assetType") as string;

    if (!(file instanceof File) || !["avatar", "background", "banner", "favicon", "cursor", "embed", "track", "artwork", "link-icon", "badge", "template-cover", "cv"].includes(assetType)) {
      return NextResponse.json({ error: "Invalid upload parameters" }, { status: 400 });
    }

    const rl = await uploadRateLimit(userId, assetType);
    if (!rl.ok) {
      return NextResponse.json({ error: `Too many uploads. Please wait ${rl.retryAfterSeconds} seconds before trying again.` }, { status: 429 });
    }

    const isTinyAsset = assetType === "favicon" || assetType === "cursor" || assetType === "link-icon" || assetType === "badge";
    const premium = isPremiumActive(await getUserById(userId));
    const maxSize = assetType === "background"
      ? (premium ? PREMIUM_BACKGROUND_MB : 10) * 1024 * 1024
      : assetType === "track"
      ? 15 * 1024 * 1024
      : isTinyAsset
      ? 1024 * 1024
      : 5 * 1024 * 1024;

    if (file.size > maxSize) {
      const limitMB = maxSize / (1024 * 1024);
      const upsell = assetType === "background" && !premium ? ` Premium gets up to ${PREMIUM_BACKGROUND_MB}MB.` : "";
      return NextResponse.json({ error: `File too large. Maximum size for ${assetType} is ${limitMB}MB.${upsell}` }, { status: 400 });
    }

    const head = Buffer.from(await file.slice(0, 4096).arrayBuffer());

    const detected = assetType === "track" ? detectAudio(head) : assetType === "cv" ? detectPdf(head) : detectImageOrVideo(head);
    if (!detected && assetType === "cv") {
      return NextResponse.json({ error: "Your CV must be a PDF." }, { status: 400 });
    }
    if (!detected) {
      return NextResponse.json({ error: "Invalid or corrupted media file format." }, { status: 400 });
    }

    if (assetType !== "track" && assetType !== "cv" && !detected.mime.startsWith("image/")) {
      return NextResponse.json({ error: "Videos can't be uploaded. Use a GIF, PNG, JPG or WebP." }, { status: 400 });
    }

    if (assetType === "link-icon" && detected.mime !== "image/png" && detected.mime !== "image/jpeg" && detected.mime !== "image/webp") {
      return NextResponse.json({ error: "A link-icon must be a static image (PNG, JPG or WebP)." }, { status: 400 });
    }

    if (!storageConfigured()) {
      return NextResponse.json({ error: "Uploads are closed right now." }, { status: 503 });
    }
    if (!(await storageHasRoom(userId, premium, file.size))) {
      return NextResponse.json({ error: "Your upload space is full. Remove a file from your page, save, and try again." }, { status: 413 });
    }

    const stored = await storagePut(Buffer.from(await file.arrayBuffer()), {
      userId,
      ext: detected.ext,
      mime: detected.mime,
    });
    if (!stored) {
      return NextResponse.json({ error: "Upload rejected by storage. Try again." }, { status: 502 });
    }

    return NextResponse.json({ url: stored.rawUrl });

  } catch (error) {

    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}
