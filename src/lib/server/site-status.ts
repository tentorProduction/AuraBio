import "server-only";
import type { SiteStatus } from "@/lib/plan-features";
import { dodoPlans } from "@/lib/payments/dodo";
import { PLAN_TAGS } from "@/lib/payments/plans";
import { razorpayConfigured } from "@/lib/payments/razorpay";
import { IMAGE_HOST_OPEN, storageConfigured } from "@/lib/storage";

/** Pages use this to sell only what works. It changes by itself when the keys are added. */
export function siteStatus(isAdmin = false): SiteStatus {
  const razorpay = razorpayConfigured();
  return {
    payments: razorpay ? [...PLAN_TAGS] : dodoPlans(isAdmin),
    razorpay,
    dodo: dodoPlans(isAdmin).length > 0,
    uploads: storageConfigured(),
    imageHost: IMAGE_HOST_OPEN && storageConfigured(),
    domains: Boolean(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ZONE_ID),
  };
}
