import { Metadata } from "next";
import HomeClient from "./HomeClient";
import JsonLd from "@/components/seo/JsonLd";
import { HOME_FAQS } from "@/components/home/faq-data";
import { siteStatus } from "@/lib/server/site-status";

// Built again every hour, so a newly added key shows up without a deploy.
export const revalidate = 3600;

const TITLE = "AuraBio - Your links, your look, one page";
const DESCRIPTION =
  "Make a free AuraBio page with your links, live widgets, colors and motion. Claim aurabio.app/yourname.";
const OG_IMAGE = "/showcase.jpg";

export const metadata: Metadata = {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    siteName: "aurabio.app",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE, alt: TITLE }],
  },
};

const faqJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.filter((f) => !f.needs || siteStatus()[f.needs]).map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: f.a,
    },
  })),
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={faqJsonLd()} />
      <HomeClient />
    </>
  );
}
