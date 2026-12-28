import { Metadata } from "next";
import PricingClient from "./PricingClient";
import { getSessionUserId } from "@/lib/auth/session";
import { getUserById } from "@/lib/features/users/db";
import { currenciesFor } from "@/lib/plan-features";
import { DONATOR_PLAN_TAG, IMAGE_HOST_PLAN_TAG, PREMIUM_PLAN, PREMIUM_PLAN_TAG, VERIFIED_PLAN_TAG, type PlanTag } from "@/lib/payments/plans";
import { siteStatus } from "@/lib/server/site-status";
import { SITE_CONFIG } from "@/lib/config";
import JsonLd from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "An AuraBio page is free. Premium costs $4.49 once and never renews. Compare the plans and add-ons.",
  alternates: {
    canonical: "/pricing",
  },
};

const pricingJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: "aurabio.app Premium",
  description:
    "10 widgets, 5 backgrounds, every effect, your own browser tab title and the Premium badge. One payment, no renewals.",
  brand: {
    "@type": "Brand",
    name: SITE_CONFIG.name,
  },
  url: `${SITE_CONFIG.url}/pricing`,
  offers: (Object.keys(PREMIUM_PLAN) as (keyof typeof PREMIUM_PLAN)[]).map(
    (currency) => ({
      "@type": "Offer",
      name: `aurabio.app Premium (${currency})`,
      price: PREMIUM_PLAN[currency].display,
      priceCurrency: currency,
      url: `${SITE_CONFIG.url}/pricing`,
      availability: `https://schema.org/${siteStatus().payments.length && currenciesFor(siteStatus()).includes(currency) ? "InStock" : "OutOfStock"}`,
    })
  ),
});

export default async function PricingPage() {
  const userId = await getSessionUserId();
  const user = userId ? await getUserById(userId) : null;
  const owned = [
    user?.isPremium && PREMIUM_PLAN_TAG,
    user?.hasImageHost && IMAGE_HOST_PLAN_TAG,
    user?.hasVerified && VERIFIED_PLAN_TAG,
    user?.hasDonator && DONATOR_PLAN_TAG,
  ].filter(Boolean) as PlanTag[];
  return (
    <>
      <JsonLd data={pricingJsonLd()} />
      <PricingClient isAuthenticated={!!userId} owned={owned} />
    </>
  );
}
