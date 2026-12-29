            import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async redirects() {
    return [
      {
        has: [{ type: "host", value: "www.aurabio.app" }],
        source: "/:path*",
        destination: "https://aurabio.app/:path*",
        permanent: true,
      },
      // The public gallery is gone; templates live in the dashboard.
      { source: "/templates", destination: "/link-in-bio", permanent: true },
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