import Link from "next/link";
import GuidePage, { CompareTable } from "@/components/seo/GuidePage";
import { PREMIUM_PLAN, VERIFIED_PLAN } from "@/lib/payments/plans";
import { siteStatus } from "@/lib/server/site-status";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

const PATH = "/guns-lol-alternative";
const TITLE = "A guns.lol alternative where fonts and layouts are free";
const DESCRIPTION = "AuraBio and guns.lol compared: free plan, one-time Premium price, effects, widgets and live game activity. Checked against both pricing pages.";
export const metadata = pageMeta(PATH, "guns.lol alternative with free fonts and layouts", DESCRIPTION);

const FAQS = [
  { q: "Is AuraBio free?", a: "Yes. The free plan has your own name, links, every font, color and layout option, one background and three widgets." },
  { q: "Does AuraBio have effects like guns.lol?", a: "Yes. Background, card, name and cursor effects, click sounds and an entry screen. Every effect is part of Premium, which is one payment." },
  { q: "Is AuraBio connected to guns.lol?", a: "No. AuraBio is a separate service with its own code and design." },
];

export default function GunsLolAlternativePage() {
  const later = siteStatus().payments.length ? "" : " (not on sale yet)";
  return (
    <GuidePage path={PATH} name="AuraBio and guns.lol" title={TITLE} description={DESCRIPTION} faqs={FAQS}
      lead={<p>AuraBio and guns.lol both make animated bio pages for gamers, streamers and Discord users, and both sell Premium as one payment. The main difference is what you get before you pay: AuraBio gives every font, color and layout on the free plan. guns.lol has been around longer, has a far larger community and more languages.</p>}>
      <h2>How do AuraBio and guns.lol compare?</h2>
      <CompareTable other="guns.lol" rows={[
        ["Free plan", "Yes, no card needed", "Yes"],
        ["Premium", `$${PREMIUM_PLAN.USD.display} once${later}`, "€7.99 once"],
        ["Layouts", "Free", "Premium"],
        ["Custom fonts", "Free", "Premium"],
        ["Link preview for chats", "Free", "Metadata settings are part of Premium"],
        ["Widgets", "3 free, 10 with Premium", "Premium"],
        ["Special effects", "Premium", "Basic ones free, the rest Premium"],
        ["Shows the game or app you have open", "Yes, with a free Windows app and browser extension", "Not listed"],
        ["Verified badge", `$${VERIFIED_PLAN.USD.display} once${later}`, "€14.99 once"],
        ["Community", "New and small", "More than 2.6 million users"],
      ]} />
      <p>guns.lol facts come from <a href="https://guns.lol/pricing" target="_blank" rel="noopener">its pricing page</a> and show normal prices, without sales. AuraBio prices are on our <Link href="/pricing">pricing page</Link>.</p>
      <h2>What can an AuraBio page do?</h2>
      <ul>
        <li>Play your own music, with a player on the page.</li>
        <li>Use a GIF or picture as the background, or start from one of the <Link href="/templates">templates</Link> with a moving scene.</li>
        <li>Show live cards for Twitch, GitHub, Roblox, TikTok, Telegram, Pinterest and Genshin Impact.</li>
        <li>Show the game, app or video you have open now. You choose what it may show. The <Link href="/download">download page</Link> lists what is sent and what never is.</li>
        <li>Count views and likes, take comments, and appear on the <Link href="/leaderboard">leaderboard</Link>.</li>
      </ul>
      <h2>When is guns.lol the better choice?</h2>
      <p>Choose guns.lol if you want a page in a language other than English, a large Discord community, or its image host today. The AuraBio image host is not open yet.</p>
      <h2>How do I start?</h2>
      <p>Claim your name, apply a template and type your usernames. Your old page can stay online while you build the new one. When it is ready, change the address in your Discord About Me and your other profiles.</p>
    </GuidePage>
  );
}
