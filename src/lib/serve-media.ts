/** The parts of Workers KV that uploads use. */
export interface MediaStore {
  put(key: string, value: Uint8Array, options: { metadata: { mime: string; size: number } }): Promise<void>;
  delete(key: string): Promise<void>;
  list(options: { prefix: string }): Promise<{ keys: { name: string; metadata?: { size: number } }[] }>;
  getWithMetadata(key: string, type: "arrayBuffer"): Promise<{ value: ArrayBuffer | null; metadata: { mime: string } | null }>;
}

export const MEDIA_HOST = "cdn.aurabio.app";

/** Sends an uploaded file from KV, through Cloudflare's cache. The cache also answers the part requests videos need. */
export async function serveMedia(request: Request, kv: MediaStore, ctx: { waitUntil(promise: Promise<unknown>): void }): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405 });
  const url = new URL(request.url);
  const key = url.pathname.slice(1);
  if (!/^[A-Za-z0-9._-]+$/.test(key)) return new Response("Not found", { status: 404 });

  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = url.origin + url.pathname;
  const cached = await cache.match(new Request(cacheKey, { headers: request.headers }));
  if (cached) return cached;

  const { value, metadata } = await kv.getWithMetadata(key, "arrayBuffer");
  if (!value) return new Response("Not found", { status: 404 });
  const size = value.byteLength;
  const headers = new Headers({
    "content-type": metadata?.mime ?? "application/octet-stream",
    "content-length": String(size),
    "cache-control": "public, max-age=604800",
    "accept-ranges": "bytes",
    "access-control-allow-origin": "*",
    "cross-origin-resource-policy": "cross-origin",
    "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'; sandbox",
  });
  ctx.waitUntil(cache.put(cacheKey, new Response(value, { headers })));

  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (!range) return new Response(value, { headers });
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  headers.set("content-length", String(end - start + 1));
  return new Response(value.slice(start, end + 1), { status: 206, headers });
}
