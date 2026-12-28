import { sql } from "drizzle-orm";

export const PREMIUM_PLAN = {
  USD: { symbol: "$", display: "4.49", amount: 449, label: "USD $" },
  INR: { symbol: "₹", display: "404", amount: 40400, label: "INR ₹" },
} as const;

export const IMAGE_HOST_PLAN = {
  USD: { symbol: "$", display: "2.69", amount: 269, label: "USD $" },
  INR: { symbol: "₹", display: "224", amount: 22400, label: "INR ₹" },
} as const;

export const VERIFIED_PLAN = {
  USD: { symbol: "$", display: "7.19", amount: 719, label: "USD $" },
  INR: { symbol: "₹", display: "764", amount: 76400, label: "INR ₹" },
} as const;

export const DONATOR_PLAN = {
  USD: { symbol: "$", display: "3.59", amount: 359, label: "USD $" },
  INR: { symbol: "₹", display: "314", amount: 31400, label: "INR ₹" },
} as const;

export const BADGE_TOKEN_PLAN = {
  USD: { symbol: "$", display: "1.79", amount: 179, label: "USD $" },
  INR: { symbol: "₹", display: "134", amount: 13400, label: "INR ₹" },
} as const;

export const ALIAS_TOKEN_PLAN = {
  USD: { symbol: "$", display: "1.34", amount: 134, label: "USD $" },
  INR: { symbol: "₹", display: "108", amount: 10800, label: "INR ₹" },
} as const;

export const DOMAIN_TOKEN_PLAN = {
  USD: { symbol: "$", display: "0.89", amount: 89, label: "USD $" },
  INR: { symbol: "₹", display: "81", amount: 8100, label: "INR ₹" },
} as const;

export const PREMIUM_PLAN_TAG = "premium_lifetime";
export const IMAGE_HOST_PLAN_TAG = "image_host_lifetime";
export const VERIFIED_PLAN_TAG = "verified_lifetime";
export const DONATOR_PLAN_TAG = "donator_lifetime";
export const BADGE_TOKEN_PLAN_TAG = "badge_token";
export const ALIAS_TOKEN_PLAN_TAG = "alias_token";
export const DOMAIN_TOKEN_PLAN_TAG = "domain_token";

export const PREMIUM_ALIAS_SLOTS_PER_TOKEN = 4;

export function aliasSlots(tokens: number, premium: boolean): number {
  return tokens * (premium ? PREMIUM_ALIAS_SLOTS_PER_TOKEN : 1);
}

export type Currency = keyof typeof PREMIUM_PLAN;
export const PLAN_TAGS = [PREMIUM_PLAN_TAG, IMAGE_HOST_PLAN_TAG, VERIFIED_PLAN_TAG, DONATOR_PLAN_TAG, BADGE_TOKEN_PLAN_TAG, ALIAS_TOKEN_PLAN_TAG, DOMAIN_TOKEN_PLAN_TAG] as const;
export type PlanTag = (typeof PLAN_TAGS)[number];

export const CURRENCIES = Object.keys(PREMIUM_PLAN) as Currency[];

export interface Plan {
  tag: PlanTag;
  name: string;
  prices: Record<Currency, { symbol: string; display: string; amount: number }>;
  badgeId?: string;
}

export const PREMIUM: Plan = {
  tag: PREMIUM_PLAN_TAG,
  name: "Premium",
  prices: PREMIUM_PLAN,
  badgeId: "premium",
};

export const IMAGE_HOST: Plan = {
  tag: IMAGE_HOST_PLAN_TAG,
  name: "Image Host",
  prices: IMAGE_HOST_PLAN,
  badgeId: "image-host",
};

export const VERIFIED: Plan = {
  tag: VERIFIED_PLAN_TAG,
  name: "Verified",
  prices: VERIFIED_PLAN,
  badgeId: "verified",
};

export const DONATOR: Plan = {
  tag: DONATOR_PLAN_TAG,
  name: "Donator",
  prices: DONATOR_PLAN,
  badgeId: "donator",
};

export const BADGE_TOKEN: Plan = {
  tag: BADGE_TOKEN_PLAN_TAG,
  name: "Badge Token",
  prices: BADGE_TOKEN_PLAN,
};

export const ALIAS_TOKEN: Plan = {
  tag: ALIAS_TOKEN_PLAN_TAG,
  name: "Alias Token",
  prices: ALIAS_TOKEN_PLAN,
};

export const DOMAIN_TOKEN: Plan = {
  tag: DOMAIN_TOKEN_PLAN_TAG,
  name: "Custom Domain",
  prices: DOMAIN_TOKEN_PLAN,
  badgeId: "domain",
};

const PLANS: Record<string, Plan> = {
  [PREMIUM_PLAN_TAG]: PREMIUM,
  [IMAGE_HOST_PLAN_TAG]: IMAGE_HOST,
  [VERIFIED_PLAN_TAG]: VERIFIED,
  [DONATOR_PLAN_TAG]: DONATOR,
  [BADGE_TOKEN_PLAN_TAG]: BADGE_TOKEN,
  [ALIAS_TOKEN_PLAN_TAG]: ALIAS_TOKEN,
  [DOMAIN_TOKEN_PLAN_TAG]: DOMAIN_TOKEN,
};

export function getPlan(tag: string | null | undefined): Plan | null {
  return tag && Object.hasOwn(PLANS, tag) ? PLANS[tag] : null;
}

export function fieldsForPlan(plan: Plan) {
  if (plan.tag === IMAGE_HOST_PLAN_TAG) return { hasImageHost: true };
  if (plan.tag === VERIFIED_PLAN_TAG) return { hasVerified: true };
  if (plan.tag === DONATOR_PLAN_TAG) return { hasDonator: true };
  if (plan.tag === BADGE_TOKEN_PLAN_TAG) return { badgeTokens: sql`badge_tokens + 1` };
  if (plan.tag === ALIAS_TOKEN_PLAN_TAG) return { aliasTokens: sql`alias_tokens + 1` };
  if (plan.tag === DOMAIN_TOKEN_PLAN_TAG) return { domainTokens: sql`domain_tokens + 1` };
  return { isPremium: true };
}

export function revokeFieldsForPlan(plan: Plan) {
  if (plan.tag === IMAGE_HOST_PLAN_TAG) return { hasImageHost: false };
  if (plan.tag === VERIFIED_PLAN_TAG) return { hasVerified: false };
  if (plan.tag === DONATOR_PLAN_TAG) return { hasDonator: false };
  if (plan.tag === BADGE_TOKEN_PLAN_TAG) return { badgeTokens: sql`MAX(badge_tokens - 1, 0)` };
  if (plan.tag === ALIAS_TOKEN_PLAN_TAG) return { aliasTokens: sql`MAX(alias_tokens - 1, 0)` };
  if (plan.tag === DOMAIN_TOKEN_PLAN_TAG) return { domainTokens: sql`MAX(domain_tokens - 1, 0)` };
  return { isPremium: false };
}

export function ownsPlan(
  user: { isPremium?: boolean | null; hasImageHost?: boolean | null; hasVerified?: boolean | null; hasDonator?: boolean | null },
  plan: Plan,
): boolean {
  if (plan.tag === IMAGE_HOST_PLAN_TAG) return Boolean(user.hasImageHost);
  if (plan.tag === VERIFIED_PLAN_TAG) return Boolean(user.hasVerified);
  if (plan.tag === DONATOR_PLAN_TAG) return Boolean(user.hasDonator);
  if (plan.tag === BADGE_TOKEN_PLAN_TAG || plan.tag === ALIAS_TOKEN_PLAN_TAG || plan.tag === DOMAIN_TOKEN_PLAN_TAG) return false;
  return Boolean(user.isPremium);
}

export type Provider = "razorpay";

export const PROVIDER: Record<Currency, Provider> = {
  INR: "razorpay",
  USD: "razorpay",
};

const PAYMENT_METHODS = {
  INR: ["upi", "card", "netbanking"],
  USD: [],
} as const satisfies Record<Currency, readonly string[]>;

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && value in PREMIUM_PLAN;
}

export function isAllowedMethod(currency: Currency, method: string): boolean {
  return (PAYMENT_METHODS[currency] as readonly string[]).includes(method);
}
