import type { ReactNode } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrightBackground from "@/components/home/BrightBackground";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/lib/config";
import { breadcrumbs, ORGANIZATION, PAGE_DATES } from "@/lib/seo";

const GUIDES = [
  { path: "/link-in-bio", name: "Link in bio guide" },
  { path: "/link-in-bio-for-gamers", name: "Link in bio for gamers" },
  { path: "/linktree-alternative", name: "AuraBio and Linktree" },
  { path: "/guns-lol-alternative", name: "AuraBio and guns.lol" },
  { path: "/templates", name: "Templates" },
  { path: "/about", name: "About AuraBio" },
] as const;

/** A page to read: one question answered at the top, then the details. */
export default function GuidePage({ path, name, title, lead, description, type = "Article", faqs = [], children }: {
  path: (typeof GUIDES)[number]["path"]; name: string; title: string; lead: ReactNode; description: string; type?: "Article" | "AboutPage"; faqs?: { q: string; a: string }[]; children: ReactNode;
}) {
  const url = `${SITE_CONFIG.url}${path}`;
  const date = PAGE_DATES[path];
  return (
    <div className="home-bright relative min-h-screen overflow-x-clip text-white">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          type === "Article"
            ? { "@type": type, "@id": `${url}#page`, headline: title, description, url, mainEntityOfPage: url, image: `${SITE_CONFIG.url}/showcase.jpg`, datePublished: "2026-12-29", dateModified: date, author: ORGANIZATION, publisher: ORGANIZATION, inLanguage: "en" }
            : { "@type": type, "@id": `${url}#page`, name: title, description, url, about: ORGANIZATION, dateModified: date, inLanguage: "en" },
          breadcrumbs([name, path]),
          ...(faqs.length ? [{ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : []),
        ],
      }} />
      <BrightBackground still />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-3xl px-5 pb-24 pt-32 sm:px-6 sm:pt-40">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/80"><Link href="/" className="underline underline-offset-4 hover:text-white">Home</Link> / {name}</nav>
        <h1 className="text-balance text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{title}</h1>
        <div className="mt-6 text-pretty text-lg leading-relaxed text-white/90">{lead}</div>
        <p className="mt-4 text-sm text-white/75">Checked on <time dateTime={date}>{new Date(date).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</time></p>
        <div className="guide mt-12">
          {children}
          {faqs.length > 0 && <h2>Common questions</h2>}
          {faqs.map(({ q, a }) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        </div>
        <Link href="/register" prefetch={false} className="press mt-14 inline-flex min-h-12 items-center rounded-full bg-white px-7 font-medium text-[#0b1437] hover:bg-[#e0f2fe]">Claim your free page</Link>
        <nav aria-label="Read next" className="mt-14 border-t border-white/20 pt-6">
          <p className="font-medium">Read next</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-white/85">
            {GUIDES.filter((g) => g.path !== path).map((g) => <li key={g.path}><Link href={g.path} className="inline-block py-1 underline underline-offset-4 hover:text-white">{g.name}</Link></li>)}
          </ul>
        </nav>
      </main>
      <Footer />
    </div>
  );
}

/** A comparison with real row and column headers, so readers and machines can follow it. */
export function CompareTable({ other, rows }: { other: string; rows: [label: string, ours: string, theirs: string][] }) {
  return (
    <table aria-label={`AuraBio and ${other} compared`}>
      <thead><tr><th scope="col">What you get</th><th scope="col">AuraBio</th><th scope="col">{other}</th></tr></thead>
      <tbody>{rows.map(([label, ours, theirs]) => <tr key={label}><th scope="row">{label}</th><td>{ours}</td><td>{theirs}</td></tr>)}</tbody>
    </table>
  );
}
