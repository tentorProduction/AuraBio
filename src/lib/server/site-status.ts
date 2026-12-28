import "server-only";
import type { SiteStatus } from "@/lib/plan-features";
import { polarConfigured } from "@/lib/payments/polar";
import { razorpayConfigured } from "@/lib/payments/razorpay";
import { storageConfigured } from "@/lib/storage";

/** Pages use this to sell only what works. It changes by itself when the keys are added. */
export function siteStatus(): SiteStatus {
  return {
    payments: razorpayConfigured() || polarConfigured(),
    uploads: storageConfigured(),
    domains: Boolean(process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ZONE_ID),
  };
}
