import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/config";

/** Search engines and AI assistants may read every public page. Sign-in pages stay open here so they can see its noindex. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/og/"], disallow: ["/api/", "/dashboard$", "/dashboard/", "/auth/", "/checkout$", "/checkout/"] },
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
  };
}
