import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/config";

export const ORGANIZATION = { "@id": `${SITE_CONFIG.url}/#organization` };
const PICTURE = { url: "/showcase.jpg", width: 1200, height: 630, alt: "Three AuraBio pages side by side" };

/** Title, description, canonical address and share card of one public page. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_CONFIG.name, type: "website", images: [PICTURE] },
    twitter: { card: "summary_large_image", title, description, images: [PICTURE] },
  };
}

export const breadcrumbs = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: ([["Home", ""], ...trail] as [string, string][]).map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_CONFIG.url}${path}` })),
});

/** When the words on each page last changed. The sitemap and the pages both read it. */
export const PAGE_DATES = {
  "/": "2026-12-29",
  "/templates": "2026-12-29",
  "/link-in-bio": "2026-12-29",
  "/link-in-bio-for-gamers": "2026-12-29",
  "/linktree-alternative": "2026-12-29",
  "/guns-lol-alternative": "2026-12-29",
  "/about": "2026-12-29",
  "/pricing": "2026-12-28",
  "/download": "2026-12-28",
  "/leaderboard": null,
  "/changelog": "2026-10-21",
  "/terms": "2026-12-22",
  "/privacy": "2026-12-28",
  "/refund": "2026-12-22",
  "/copyright": "2026-12-22",
} as const satisfies Record<string, string | null>;
