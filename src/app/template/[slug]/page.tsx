import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import TemplatePageClient, { type PublicTemplateView } from "@/components/templates/TemplatePageClient";
import { getPublicTemplateBySlug, getPublicTemplateCards, getViewerFavorite } from "@/lib/features/templates/db";
import { isAuthenticated } from "@/lib/auth/session";
import { SITE_CONFIG } from "@/lib/config";
import JsonLd from "@/components/seo/JsonLd";
import Footer from "@/components/Footer";
import Link from "next/link";
import Image from "next/image";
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

  // The next four described templates, so each page links to its neighbours.
  const noted = Object.keys(TEMPLATE_NOTES);
  const at = Math.max(noted.indexOf(tpl.slug), 0);
  const nearby = [...noted.slice(at + 1), ...noted.slice(0, at)].filter((s) => s !== tpl.slug).slice(0, 4);
  const [auth, favorite, related] = await Promise.all([isAuthenticated(), getViewerFavorite(tpl.id), getPublicTemplateCards(nearby)]);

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
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [breadcrumbs([tpl.name, `/template/${tpl.slug}`])] }} />
      <Navbar isAuthenticated={auth} />
      <main className="flex flex-1 flex-col">
        <TemplatePageClient template={view} isAuthenticated={auth} />
        <div className="w-full max-w-[900px] mx-auto px-4 pb-20 text-white/75 text-[0.9375rem] leading-relaxed">
          <section>
            <h2 className="text-white text-[1.25rem]">How to use {tpl.name}</h2>
            <ol className="mt-3 list-decimal pl-5 space-y-1.5">
              <li>{auth ? "You are signed in, so you can start right away." : <><Link href="/register" className="text-white underline underline-offset-4">Make a free AuraBio page</Link> or sign in.</>}</li>
              <li>Press Preview to see {tpl.name} on your own page before anything changes.</li>
              <li>Press Apply template.{tpl.requiresPremium ? " This one uses Premium effects, so it needs a Premium plan." : " It is free to use."}</li>
              <li>Change the colors, fonts or background later in your dashboard if you want it more your own.</li>
            </ol>
            <p className="mt-3">Applying a template changes how your page looks. Your username, picture, bio, links and music stay as they are.</p>
          </section>
          {related.length > 0 && (
            <section className="mt-12">
              <h2 className="text-white text-[1.25rem]">More templates like this</h2>
              <ul className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/template/${r.slug}`} className="group block">
                      <span className="block aspect-[11/20] rounded-xl overflow-hidden bg-[#0c0c0c]">
                        {r.thumbnailUrl && <Image src={r.thumbnailUrl} alt={`${r.name} template`} width={220} height={400} unoptimized className="w-full h-full object-cover transition-opacity group-hover:opacity-85" />}
                      </span>
                      <span className="mt-2 block text-white text-[0.9375rem]">{r.name}</span>
                      <span className="block text-[0.8125rem] text-white/60">{TEMPLATE_NOTES[r.slug]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}