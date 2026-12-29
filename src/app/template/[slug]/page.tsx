import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import TemplatePageClient, { type PublicTemplateView } from "@/components/templates/TemplatePageClient";
import { getPublicTemplateBySlug, getViewerFavorite } from "@/lib/features/templates/db";
import { isAuthenticated } from "@/lib/auth/session";
import { SITE_CONFIG } from "@/lib/config";
import JsonLd from "@/components/seo/JsonLd";
import Footer from "@/components/Footer";
import { breadcrumbs } from "@/lib/seo";
import { TEMPLATE_NOTES } from "@/lib/template-notes";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const tpl = await getPublicTemplateBySlug(slug);
  if (!tpl) return { title: { absolute: "Template not found" } };

  const note = TEMPLATE_NOTES[tpl.slug];
  const description = note ?? `${tpl.name}, a link in bio template${tpl.creatorUsername ? ` by @${tpl.creatorUsername}` : ""}. Apply it to your AuraBio page in one click.`;
  const url = `${SITE_CONFIG.url}/template/${tpl.slug}`;
  const ogImage = tpl.thumbnailUrl || "/showcase.jpg";

  return {
    title: `${tpl.name}: link in bio template`,
    ...(!note && { robots: { index: false } }),
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: tpl.name,
      description,
      url,
      siteName: SITE_CONFIG.name,
      images: [{ url: ogImage }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: tpl.name,
      description,
      images: [ogImage],
    },
  };
}

export default async function TemplatePage({ params }: Params) {
  const { slug } = await params;
  const tpl = await getPublicTemplateBySlug(slug);
  if (!tpl) notFound();

  const [auth, favorite] = await Promise.all([isAuthenticated(), getViewerFavorite(tpl.id)]);

  const view: PublicTemplateView = {
    id: tpl.id,
    slug: tpl.slug,
    name: tpl.name,
    thumbnailUrl: tpl.thumbnailUrl,
    shareUrl: `${SITE_CONFIG.url}/template/${tpl.slug}`,
    useCount: tpl.useCount,
    favoriteCount: tpl.favoriteCount,
    creatorUsername: tpl.creatorUsername,
    creatorAvatarUrl: tpl.creatorAvatarUrl,
    favorited: favorite.favorited,
    requiresPremium: tpl.requiresPremium,
    note: TEMPLATE_NOTES[tpl.slug],
  };

  return (
    <div className="min-h-screen flex flex-col">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [breadcrumbs(["Templates", "/templates"], [tpl.name, `/template/${tpl.slug}`])] }} />
      <Navbar isAuthenticated={auth} />
      <main className="flex flex-1 flex-col"><TemplatePageClient template={view} isAuthenticated={auth} /></main>
      <Footer />
    </div>
  );
}