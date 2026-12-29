import Image from "next/image";
import Link from "next/link";
import { and, desc, eq, inArray } from "drizzle-orm";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrightBackground from "@/components/home/BrightBackground";
import JsonLd from "@/components/seo/JsonLd";
import { db, schema } from "@/lib/db";
import { SITE_CONFIG } from "@/lib/config";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { TEMPLATE_NOTES } from "@/lib/template-notes";
import { sanitizeTemplateConfig, templateRequiresPremium } from "@/lib/template-config";

export const dynamic = "force-dynamic";

const PATH = "/templates";
const DESCRIPTION = "Free link in bio templates with moving anime, city and nature scenes. Pick one, add your links and publish. No code needed.";
export const metadata = pageMeta(PATH, "Link in bio templates, free and animated", DESCRIPTION);

export default async function TemplatesPage() {
  const rows = await db
    .select({ slug: schema.templates.slug, name: schema.templates.name, cover: schema.templates.thumbnailUrl, config: schema.templates.config })
    .from(schema.templates)
    .where(and(eq(schema.templates.isPublic, true), inArray(schema.templates.slug, Object.keys(TEMPLATE_NOTES))))
    .orderBy(desc(schema.templates.id));
  const templates = rows.map(({ config, ...row }) => ({ ...row, premium: templateRequiresPremium(sanitizeTemplateConfig((config ?? {}) as Record<string, unknown>)) }));
  const free = templates.filter((t) => !t.premium).length;

  return (
    <div className="home-bright relative min-h-screen overflow-x-clip text-white">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage", "@id": `${SITE_CONFIG.url}${PATH}#page`, name: "Link in bio templates", description: DESCRIPTION, url: `${SITE_CONFIG.url}${PATH}`,
            mainEntity: { "@type": "ItemList", numberOfItems: templates.length, itemListElement: templates.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE_CONFIG.url}/template/${t.slug}` })) },
          },
          breadcrumbs(["Templates", PATH]),
        ],
      }} />
      <BrightBackground />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-32 sm:px-6 sm:pt-40">
        <h1 className="max-w-3xl text-balance text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.03em]">Link in bio templates that move.</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/90">Pick a look for your page. Your own picture, bio, links and music stay when you change it. {free} of these {templates.length} are free, and the rest use Premium effects.</p>
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {templates.map((t, i) => (
            <li key={t.slug}>
              <Link href={`/template/${t.slug}`} className="group block">
                {t.cover && <Image src={t.cover} alt={`${t.name} template: ${TEMPLATE_NOTES[t.slug]}`} width={660} height={1200} unoptimized loading={i < 4 ? "eager" : "lazy"} fetchPriority={i < 2 ? "high" : "auto"} className="h-auto w-full rounded-2xl ring-1 ring-white/15" />}
                <h2 className="mt-3 text-base font-medium underline-offset-4 group-hover:underline">{t.name}</h2>
              </Link>
              <p className="mt-1 text-sm leading-relaxed text-white/85">{TEMPLATE_NOTES[t.slug]}{t.premium && " Premium."}</p>
            </li>
          ))}
        </ul>
        <section className="guide mt-20 max-w-3xl">
          <h2>How do I use a template?</h2>
          <p>Make a free account, open Templates in your dashboard and press Use. It changes the background, card, colors, fonts and layout. It does not touch your words, links or songs, so you can try several.</p>
          <h2>Can I change it afterwards?</h2>
          <p>Yes. A template is only a start. Every color, font and spacing can be changed, and you can put your own picture or GIF in the background. New to this? Read the <Link href="/link-in-bio">link in bio guide</Link>.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
