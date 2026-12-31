            import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // vinext leaves streamed canonical and description tags in <body>, where Google ignores them.
  // Default HTML-limited bot list plus Googlebot, so Google gets them in <head>.
  htmlLimitedBots: /(?:^|[^\w-])[\w-]+-Google|Google-[\w-]+|Googlebot|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/,
  devIndicators: false,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async redirects() {
    // Addresses from the old site that Google still knows: one hop to the page that replaced them.
    const moved = [
      ["/templates", "/link-in-bio"],
      ["/sign-up", "/register"],
      ["/sign-in", "/signin"],
      ["/features", "/"],
    ];
    return [
      ...moved.flatMap(([source, to]) => [
        { has: [{ type: "host" as const, value: "www.aurabio.app" }], source, destination: `https://aurabio.app${to}`, permanent: true },
        { source, destination: to, permanent: true },
      ]),
      {
        has: [{ type: "host", value: "www.aurabio.app" }],
        source: "/:path*",
        destination: "https://aurabio.app/:path*",
        permanent: true,
      },
    ];
  },
  experimental: {
    // Image host files are up to IMAGE_HOST_MAX_FILE_MB (95MB) plus multipart overhead.
    proxyClientMaxBodySize: "100mb",
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
  reactCompiler: true,
  images: {
    // Workers have no image resizer set up; without this, /_next/image answers 400.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "host.aurabio.app",
      },
      {
        protocol: "https",
        hostname: "cdn.aurabio.app",
      },
      {
        protocol: "https",
        hostname: "cdn.discordapp.com",
      },
      {
        protocol: "https",
        hostname: "discord-decoration.art",
      },
      {
        protocol: "https",
        hostname: "i.scdn.co",
      },
      {
        protocol: "https",
        hostname: "media.discordapp.net",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "media.valorant-api.com",
      },
      {
        protocol: "https",
        hostname: "api.henrikdev.xyz",
      }
    ],
  },
};

export default nextConfig;