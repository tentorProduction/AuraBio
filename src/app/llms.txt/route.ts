import { SITE_CONFIG } from "@/lib/config";
import { MAX_LINKS } from "@/lib/links";
import { FREE_FEATURES, PLAN_LIMITS, PREMIUM_FEATURES } from "@/lib/plan-features";
import { PREMIUM_PLAN } from "@/lib/payments/plans";
import { siteStatus } from "@/lib/server/site-status";
import { HOME_FAQS } from "@/components/home/faq-data";

export const dynamic = "force-dynamic";

/** The facts about AuraBio in plain text, for AI assistants. Everything here is also on the public pages. */
export function GET() {
  const status = siteStatus();
  const url = SITE_CONFIG.url;
  const works = (needs?: keyof typeof status) => !needs || Boolean(status[needs]);
  const text = `# AuraBio

> AuraBio (aurabio.app) is a free link in bio website. Members get one page at ${url}/username with their links, live widgets, music and their own design.

- Free plan: ${FREE_FEATURES.filter((f) => works(f.needs)).map((f) => f.text).join("; ")}. Up to ${MAX_LINKS} links.
- Premium: $${PREMIUM_PLAN.USD.display}, paid once, no subscription.${status.payments.length ? "" : " Not on sale yet."} Adds: ${PREMIUM_FEATURES.filter((f) => works(f.needs)).map((f) => f.text).join("; ")}.
- Limits, free and Premium: ${PLAN_LIMITS.filter((l) => works(l.needs)).map((l) => `${l.label} ${l.free} and ${l.premium}`).join("; ")}.
- Windows app and browser extension: free, show the game, app or video a member has open.
- Support: support@aurabio.app

## Pages

- [Link in bio guide](${url}/link-in-bio): what a link in bio is and how to add one to Instagram, TikTok, X, YouTube and Discord
- [For gamers and streamers](${url}/link-in-bio-for-gamers): Twitch status, the game you have open, Roblox and Genshin Impact cards
- [Templates](${url}/templates): every ready-made design with a picture and description
- [Pricing](${url}/pricing): plans, limits and add-ons
- [Download](${url}/download): Windows app and browser extension, set-up steps, and what they send
- [Compared with Linktree](${url}/linktree-alternative)
- [Compared with guns.lol](${url}/guns-lol-alternative)
- [About](${url}/about)
- [Create an account](${url}/register): a person has to do this step, because it includes a human check

## Questions

${HOME_FAQS.filter((f) => works(f.needs)).map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600", "x-robots-tag": "noindex" } });
}
