import Link from "next/link";
import GuidePage, { CompareTable } from "@/components/seo/GuidePage";
import { PREMIUM_PLAN } from "@/lib/payments/plans";
import { MAX_LINKS } from "@/lib/links";
import { siteStatus } from "@/lib/server/site-status";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

const PATH = "/linktree-alternative";
const TITLE = "A Linktree alternative with no monthly fee";
const DESCRIPTION = "AuraBio and Linktree compared: price, design, live widgets and selling tools. Which one fits you, with the parts where Linktree is better.";
export const metadata = pageMeta(PATH, "Linktree alternative with no monthly fee", DESCRIPTION);

const FAQS = [
  { q: "Is AuraBio a free Linktree alternative?", a: "Yes. The free plan has your own name, your links, every font, color and layout option, one background and three widgets. No card is needed." },
  { q: "Can I move my Linktree to AuraBio?", a: "There is no import button. Claim your name, add your links by tapping each platform and typing your username, then change the address in your social profiles." },
  { q: "Is AuraBio connected to Linktree?", a: "No. AuraBio is a separate service. Linktree is a trademark of its owner." },
];

export default function LinktreeAlternativePage() {
  const price = `$${PREMIUM_PLAN.USD.display} once${siteStatus().payments.length ? "" : " (not on sale yet)"}`;
  return (
    <GuidePage path={PATH} name="AuraBio and Linktree" title={TITLE} description={DESCRIPTION} faqs={FAQS}
      lead={<p>AuraBio is a link in bio page for people who care how their page looks. The free plan covers design, links and three live widgets, and Premium is a single payment. Linktree is the bigger service and is the better choice if you want to sell products, collect emails or work as a team.</p>}>
      <h2>How do AuraBio and Linktree compare?</h2>
      <CompareTable other="Linktree" rows={[
        ["Free plan", "Yes, no card needed", "Yes, with unlimited basic links"],
        ["Paid plan", price, "Starter, Pro and Premium, paid every month or year"],
        ["Links", `Up to ${MAX_LINKS}`, "Unlimited"],
        ["Fonts, colors and layouts", "All of them are free", "Custom designs are part of Pro"],
        ["Moving backgrounds", "A GIF or a template with a clip, free", "Video backgrounds are a paid feature"],
        ["Live widgets", "Twitch, GitHub, Roblox, TikTok, Telegram and more", "Embeds for videos, music and other content"],
        ["Shows the game or app you have open", "Yes, with a free Windows app", "Not listed"],
        ["Removing the logo", "Premium", "Pro"],
        ["Selling products and courses", "No", "Yes"],
        ["Email and phone sign-ups", "No", "Yes, also on the free plan"],
        ["Teams", "No", "Yes, on team plans"],
      ]} />
      <p>Linktree facts come from <a href="https://linktr.ee/s/pricing" target="_blank" rel="noopener">its pricing page</a>. Its prices differ by country, so check the amount there. AuraBio prices are on our <Link href="/pricing">pricing page</Link>.</p>
      <h2>When is AuraBio the better choice?</h2>
      <ul>
        <li>You want your page to look like you, with your own background, fonts and motion, before you pay for anything.</li>
        <li>You play, stream or code, and want your page to show it live.</li>
        <li>You do not want another subscription.</li>
      </ul>
      <h2>When is Linktree the better choice?</h2>
      <ul>
        <li>You sell digital products or courses from your page.</li>
        <li>You need more than {MAX_LINKS} links, or detailed reports about clicks.</li>
        <li>An agency or a team manages many pages.</li>
      </ul>
      <h2>How do I switch?</h2>
      <p>Claim a name, choose one of the <Link href="/templates">templates</Link> and add your links. Then replace the old address in your Instagram, TikTok and other profiles. The <Link href="/link-in-bio">link in bio guide</Link> shows where that setting is in each app.</p>
    </GuidePage>
  );
}
