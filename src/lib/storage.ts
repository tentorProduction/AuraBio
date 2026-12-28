import "server-only";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { CDN_BASE, storedFileId } from "@/lib/cdn";
import { purgeCloudflareFiles } from "@/lib/cloudflare";
import { db, schema } from "@/lib/db";
import { binding } from "@/lib/request-scope";
import type { MediaStore } from "@/lib/serve-media";

// Uploaded files live in Workers KV and worker.ts serves them on cdn.aurabio.app.
// KV is free without a card: 1 GB in all, 25 MB per file. Image Host needs far more, so it stays closed until R2 is on.
export const IMAGE_HOST_OPEN = false;
export const PREMIUM_BACKGROUND_MB = 24;
const MB = 1024 * 1024;
const ROOM = { free: 40 * MB, premium: 100 * MB };
const UNSAVED_MS = 60 * 60 * 1000; // a file this new may belong to an edit that is not saved yet

export interface StoragePutResult {
  key: string;
  rawUrl: string;
}

const media = () => binding<MediaStore>("MEDIA");

export const storageConfigured = () => media() !== undefined;
export const storageRawUrl = (key: string) => CDN_BASE + key;

export function isOwnedStorageKey(userId: number, key: string | null | undefined): boolean {
  return typeof key === "string" && key.startsWith(`u${userId}_`);
}

export function isStorageKeyUsableBy(userId: number, key: string | null | undefined): boolean {
  if (typeof key !== "string" || key.length === 0) return false;
  const match = /^u(\d+)_/.exec(key);
  return !match || Number(match[1]) === userId;
}

export async function storagePut(
  buf: Buffer,
  opts: { userId?: number; ext?: string; mime?: string } = {},
): Promise<StoragePutResult | null> {
  const kv = media();
  if (!kv) return null;
  const ext = (opts.ext ?? "jpg").replace(/[^A-Za-z0-9]/g, "").toLowerCase() || "jpg";
  const key = `${opts.userId ? `u${opts.userId}` : "media"}_${Date.now()}_${randomUUID().slice(0, 8)}.${ext}`;
  try {
    await kv.put(key, new Uint8Array(buf), { metadata: { mime: opts.mime ?? "application/octet-stream", size: buf.length } });
    return { key, rawUrl: storageRawUrl(key) };
  } catch (error) {
    console.error("[storage] put failed:", error);
    return null;
  }
}

/** Whether a member may store `size` more bytes. When full, their files that nothing uses any more are deleted first. */
export async function storageHasRoom(userId: number, premium: boolean, size: number): Promise<boolean> {
  const kv = media();
  if (!kv) return false;
  const { keys } = await kv.list({ prefix: `u${userId}_` });
  const room = premium ? ROOM.premium : ROOM.free;
  const total = (files: typeof keys) => files.reduce((sum, file) => sum + (file.metadata?.size ?? 0), size);
  if (total(keys) <= room) return true;

  const { users, userSettings, userBackgrounds, userBadges, templates } = schema;
  const used = JSON.stringify(
    await Promise.all([
      db.select().from(users).where(eq(users.id, userId)),
      db.select().from(userSettings).where(eq(userSettings.userId, userId)),
      db.select().from(userBackgrounds).where(eq(userBackgrounds.userId, userId)),
      db.select().from(userBadges).where(eq(userBadges.userId, userId)),
      db.select().from(templates).where(eq(templates.userId, userId)),
    ]),
  );
  const unused = keys.filter(({ name }) => Number(name.split("_")[1]) < Date.now() - UNSAVED_MS && !used.includes(name));
  await storageDeleteKeys(unused.map(({ name }) => name));
  return total(keys.filter((file) => !unused.includes(file))) <= room;
}

export interface StorageDeleteResult {
  deleted: string[];
  failed: string[];
}

export async function storageDeleteKeys(keys: string[]): Promise<StorageDeleteResult> {
  const kv = media();
  const result: StorageDeleteResult = { deleted: [], failed: [] };
  for (const key of new Set(keys.filter(Boolean))) {
    try {
      if (!kv) throw new Error("no storage");
      await kv.delete(key);
      result.deleted.push(key);
    } catch {
      result.failed.push(key);
    }
  }
  return result;
}

export async function storageDeleteOwned(userId: number, urls: (string | null | undefined)[]): Promise<void> {
  const keys = urls.map((url) => storedFileId(url)).filter((key): key is string => isOwnedStorageKey(userId, key));
  if (keys.length === 0) return;
  const { deleted, failed } = await storageDeleteKeys(keys);
  if (failed.length > 0) console.error(`[storage] ${failed.length} owned file(s) not deleted`);
  if (deleted.length > 0) await purgeCloudflareFiles(deleted.map(storageRawUrl));
}

export async function storageFetchObject(key: string, init?: RequestInit): Promise<Response | null> {
  try {
    return await fetch(storageRawUrl(key), init);
  } catch (error) {
    console.error(`[storage] fetch failed for ${key}:`, error);
    return null;
  }
}
