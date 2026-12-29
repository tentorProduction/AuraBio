import type { MetadataRoute } from "next";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { withSettings } from "@/lib/db/settings";
import { SITE_CONFIG } from "@/lib/config";
import { PAGE_DATES } from "@/lib/seo";
import { hasProfileContent } from "@/lib/profile-content";
import { TEMPLATE_NOTES } from "@/lib/template-notes";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = Object.entries(PAGE_DATES).map(([path, date]) => ({ url: `${SITE_CONFIG.url}${path === "/" ? "" : path}`, ...(date && { lastModified: date }) }));
  try {
    const [templates, profiles] = await Promise.all([
      db
        .select({ slug: schema.templates.slug, cover: schema.templates.thumbnailUrl, updatedAt: schema.templates.updatedAt })
        .from(schema.templates)
        .where(and(eq(schema.templates.isPublic, true), inArray(schema.templates.slug, Object.keys(TEMPLATE_NOTES)))),
      db
        .select({ username: schema.users.username, updatedAt: schema.users.updatedAt, settings: schema.userSettings.data })
        .from(schema.users)
        .leftJoin(schema.userSettings, eq(schema.users.id, schema.userSettings.userId))
        .where(eq(schema.users.needsUsername, false)),
    ]);
    pages.push(
      ...templates.map((t) => ({ url: `${SITE_CONFIG.url}/template/${t.slug}`, lastModified: t.updatedAt, ...(t.cover?.startsWith("/") && { images: [`${SITE_CONFIG.url}${t.cover}`] }) })),
      ...profiles.map(withSettings).filter(hasProfileContent).map((p) => ({ url: `${SITE_CONFIG.url}/${p.username}`, lastModified: p.updatedAt })),
    );
  } catch (error) {
    console.error("[sitemap] failed to load templates and profiles:", error);
  }
  return pages;
}
