import { Metadata } from "next";
import HomeClient from "./HomeClient";
import JsonLd from "@/components/seo/JsonLd";
import { HOME_FAQS } from "@/components/home/faq-data";
import { siteStatus } from "@/lib/server/site-status";
import { SITE_CONFIG } from "@/lib/config";
import { FREE_FEATURES } from "@/lib/plan-features";
import { ORGANIZATION, pageMeta } from "@/lib/seo";

// Built again every hour, so a newly added key shows up without a deploy.
export const revalidate = 3600;

const TITLE = "Free link in bio page with music and live widgets | AuraBio";
const DESCRIPTION = "Make a free link in bio page with your socials, music, live widgets and moving templates. Claim aurabio.app/yourname, no card needed.";
export const metadata: Metadata = { ...pageMeta("/", TITLE, DESCRIPTION), title: { absolute: TITLE } };

const homeJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE_CONFIG.url}/#app`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      description: DESCRIPTION,
      image: `${SITE_CONFIG.url}/showcase.jpg`,
      applicationCategory: "SocialNetworkingApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
      featureList: FREE_FEATURES.map((f) => f.text),
      publisher: ORGANIZATION,
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_CONFIG.url}/#faq`,
      mainEntity: HOME_FAQS.filter((f) => !f.needs || siteStatus()[f.needs]).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <HomeClient />
    </>
  );
}
