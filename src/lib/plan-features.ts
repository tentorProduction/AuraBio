import {
  ALIAS_TOKEN, BADGE_TOKEN, BADGE_TOKEN_PLAN_TAG, DOMAIN_TOKEN, DOMAIN_TOKEN_PLAN_TAG, DONATOR, IMAGE_HOST, IMAGE_HOST_PLAN_TAG, VERIFIED,
  CURRENCIES, type Currency, type Plan, type PlanTag,
} from "@/lib/payments/plans";

/** What this server can do right now. Each part needs its own keys, see lib/server/site-status.ts. */
export interface SiteStatus {
  /** The plans that can be paid for. */
  payments: PlanTag[];
  /** The only one that takes rupees. */
  razorpay: boolean;
  dodo: boolean;
  uploads: boolean;
  imageHost: boolean;
  domains: boolean;
  /** Widgets, by platform or type, that wait for a key. */
  widgetsOff: string[];
}
type Need = "uploads" | "imageHost" | "domains";

/** `needs` marks a feature as "soon" while the server cannot do it. */
export interface Feature {
  text: string;
  needs?: Need;
}

export const PLAN_LIMITS: { label: string; free: string; premium: string; needs?: Need }[] = [
  { label: "Widgets", free: "3", premium: "10" },
  { label: "Backgrounds", free: "1", premium: "5" },
  { label: "Aliases per Alias Token", free: "1", premium: "4" },
  { label: "Music tracks", free: "1", premium: "10", needs: "uploads" },
  { label: "Background GIF size", free: "10 MB", premium: "24 MB", needs: "uploads" },
];

export const FREE_FEATURES: Feature[] = [
  { text: "Your own name and page" },
  { text: "Every font, color and layout option" },
  { text: "Links, likes, views and comments" },
  { text: "Live activity from your PC or browser" },
  { text: "Your own link preview for chats" },
];

export const PREMIUM_FEATURES: Feature[] = [
  { text: "No AuraBio link on your page" },
  { text: "Every background, card and text effect" },
  { text: "Every click effect, sound and cursor trail" },
  { text: "Every entry transition" },
  { text: "Every Premium template" },
  { text: "Your own browser tab title" },
  { text: "Your own tab icon and cursor", needs: "uploads" },
  { text: "Premium badge" },
];

const PLAN_NEEDS: Partial<Record<PlanTag, Need>> = {
  [IMAGE_HOST_PLAN_TAG]: "imageHost",
  [BADGE_TOKEN_PLAN_TAG]: "uploads",
  [DOMAIN_TOKEN_PLAN_TAG]: "domains",
};

/** Whether a plan can be bought now and would work once bought. */
export function onSale(status: SiteStatus, tag: PlanTag): boolean {
  const need = PLAN_NEEDS[tag];
  return status.payments.includes(tag) && (!need || status[need]);
}

/** Dodo charges in dollars, so rupee prices are hidden when it is the only way to pay. */
export const currenciesFor = (status: SiteStatus): Currency[] => (status.payments.length && !status.razorpay ? ["USD"] : CURRENCIES);

export const ADD_ONS: { plan: Plan; title: string; href: string; features: string[] }[] = [
  { plan: VERIFIED, title: "Verified badge", href: "/checkout/verified", features: ["A checkmark beside your name", "Yours to show or hide"] },
  { plan: DONATOR, title: "Donator badge", href: "/checkout/donator", features: ["A heart beside your name", "Helps pay for AuraBio"] },
  { plan: BADGE_TOKEN, title: "Custom badge", href: "/checkout/badge-token", features: ["One badge with your picture and name", "Buy more for more badges"] },
  { plan: ALIAS_TOKEN, title: "Alias Token", href: "/checkout/alias-token", features: ["One more name that opens your page", "4 names per token with Premium"] },
  { plan: DOMAIN_TOKEN, title: "Custom domain", href: "/checkout/domain-token", features: ["Use a domain you already own", "For your page or Image Host links"] },
  { plan: IMAGE_HOST, title: "Image Host", href: "/checkout/image-host", features: ["50 GB of space, 95 MB per file", "Short links and password lock"] },
];
