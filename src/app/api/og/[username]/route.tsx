import { withSettings } from '@/lib/db/settings'
import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { users, userSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { isVideoUrl } from "@/lib/utils/media";
import { OG_WIDTH, OG_HEIGHT, isAllowedOgImage, ogImageVersion } from "@/lib/og";
import { readFile } from "node:fs/promises";
import { binding } from "@/lib/request-scope";
import { join } from "node:path";

export const runtime = "nodejs";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username: rawUsername } = await params;
  const username = rawUsername.toLowerCase().trim();

  if (!username || !/^[a-z0-9_.]{1,32}$/.test(username)) {
    return new Response(null, { status: 400 });
  }

  // Drawing the picture loads large font and image engines. Keep each version in Cloudflare's cache so bots that ask again (each version has its own ?v= address) do not draw it again.
  const edge = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const hit = await edge?.match(new Request(req.url)).catch(() => undefined);
  if (hit) {
    const again = new Response(hit.body, hit);
    again.headers.set("x-og-cache", "hit");
    return again;
  }

  const rows = await db
    .select({
      username: users.username,
      settings: userSettings.data,
    })
    .from(users)
    .leftJoin(userSettings, eq(users.id, userSettings.userId))
    .where(eq(users.username, username))
    .limit(1).then((rows) => rows.map(withSettings));

  if (rows.length === 0) {
    return new Response(null, { status: 404 });
  }

  const row = rows[0];

  const search = new URL(req.url).searchParams;
  if (
    rawUsername !== row.username ||
    [...search.keys()].some((k) => k !== "v") ||
    search.getAll("v").length !== 1 ||
    search.get("v") !== ogImageVersion(row)
  ) {
    return new Response(null, { status: 404 });
  }

  const name = (row.displayName?.trim() || row.username).slice(0, 32);
  
  // One picture that cannot be read would leave the whole preview blank, so only real PNG, JPEG or GIF bytes go in.
  async function picture(source: string): Promise<string | null> {
    try {
      const own = source.startsWith("/");
      // Workers have no disk: read the site's own files through the static asset binding.
      const assets = own ? binding<{ fetch(url: URL): Promise<Response> }>("ASSETS") : null;
      const bytes = own && !assets
        ? await readFile(join(process.cwd(), "public", source))
        : await (async () => {
            const res = assets ? await assets.fetch(new URL(source, req.url)) : await fetch(source, { signal: AbortSignal.timeout(5000) });
            return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
          })();
      const head = bytes?.toString("hex", 0, 3);
      const mime = head === "89504e" ? "png" : head === "ffd8ff" ? "jpeg" : head === "474946" ? "gif" : null;
      return bytes && mime ? `data:image/${mime};base64,${bytes.toString("base64")}` : null;
    } catch {
      return null;
    }
  }

  const ownBackground =
    row.embedBackgroundUrl &&
    !isVideoUrl(row.embedBackgroundUrl) &&
    isAllowedOgImage(row.embedBackgroundUrl)
      ? row.embedBackgroundUrl
      : null;
  const ownAvatar =
    row.embedIconUrl && !isVideoUrl(row.embedIconUrl) && isAllowedOgImage(row.embedIconUrl)
      ? row.embedIconUrl
      : null;

  const [background, avatar] = await Promise.all([
    Promise.resolve(ownBackground && picture(ownBackground)).then((own) => own ?? picture("/og-banner.jpg")),
    Promise.resolve(ownAvatar && picture(ownAvatar)).then((own) => own ?? picture("/Og.png")),
  ]);

  const image = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#050505",
        }}
      >
        {background ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={background}
            alt=""
            width={OG_WIDTH}
            height={OG_HEIGHT}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: OG_WIDTH,
              height: OG_HEIGHT,
              objectFit: "cover",
            }}
          />
        ) : null}

        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            left: 0,
            width: OG_WIDTH,
            height: OG_HEIGHT,
            backgroundColor: "rgba(5,5,5,0.7)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt=""
              width={200}
              height={200}
              style={{
                width: 200,
                height: 200,
                borderRadius: 100,
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                width: 200,
                height: 200,
                borderRadius: 100,
                backgroundColor: "#161616",
              }}
            />
          )}

          <div
            style={{
              display: "flex",
              marginTop: 34,
              fontSize: 64,
              color: "#ffffff",
            }}
          >
            {name}
          </div>
        </div>
      </div>
    ),
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      headers: {
        "Cache-Control": "public, max-age=2592000, s-maxage=2592000, immutable",
      },
    }
  );
  if (!edge) {
    image.headers.set("x-og-cache", "none");
    return image;
  }
  const bytes = await image.arrayBuffer();
  const out = new Response(bytes, { headers: image.headers });
  const saved = await edge.put(new Request(req.url), out.clone()).then(() => "miss", (e: unknown) => `put-failed:${String(e).slice(0, 80)}`);
  out.headers.set("x-og-cache", saved);
  return out;
}
