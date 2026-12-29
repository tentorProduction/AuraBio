import Link from "next/link";
import GuidePage from "@/components/seo/GuidePage";
import { PREMIUM_PLAN } from "@/lib/payments/plans";
import { MAX_LINKS } from "@/lib/links";
import { siteStatus } from "@/lib/server/site-status";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

const PATH = "/about";
const DESCRIPTION = "AuraBio makes free link in bio pages with live widgets, music and motion. What it does, what it costs, and how to reach us.";
export const metadata = pageMeta(PATH, "About our free link in bio pages", DESCRIPTION);

export default function AboutPage() {
  return (
    <GuidePage path={PATH} name="About AuraBio" title="About AuraBio" description={DESCRIPTION} type="AboutPage"
      lead={<p>AuraBio is a website where you make one page for all your links. Each member gets an address such as aurabio.app/yourname and can add links, music, live widgets, a CV and their own look. The basic plan is free.</p>}>
      <h2>Who is it for?</h2>
      <p>AuraBio is made for people with something to show: gamers, streamers, musicians, developers, artists and students. Most of them already have several profiles and want one address that opens all of them.</p>
      <h2>What can you do with it?</h2>
      <ul>
        <li>Add up to {MAX_LINKS} links, as icons or as wide buttons.</li>
        <li>Pick from ready-made <Link href="/templates">templates</Link>, or change every font, color and layout yourself.</li>
        <li>Add widgets that update by themselves, for example for Twitch, GitHub, Roblox and Telegram.</li>
        <li>Play a song and set a picture or GIF as the background.</li>
        <li>Show the app, game or video you have open, with a free <Link href="/download">Windows app and browser extension</Link>.</li>
        <li>See how many people opened your page and liked it.</li>
      </ul>
      <h2>What does it cost?</h2>
      <p>The free plan costs nothing and has no end date. Premium costs ${PREMIUM_PLAN.USD.display}, paid once, and adds more widgets, more backgrounds and every effect.{siteStatus().payments.length ? "" : " It is not on sale yet."} There are no subscriptions. The <Link href="/pricing">pricing page</Link> has every detail.</p>
      <h2>How does AuraBio make money?</h2>
      <p>From Premium and small add-ons such as badges. Free pages carry a small AuraBio link.</p>
      <h2>What about my data?</h2>
      <p>Your page is public, so anyone can see what you put on it. The <Link href="/privacy">privacy policy</Link> says what we store, why, and how to delete it. If you see a page that breaks the <Link href="/terms">terms</Link> or uses your work, write to us.</p>
      <h2>How do I reach AuraBio?</h2>
      <p>Email <a href="mailto:support@aurabio.app">support@aurabio.app</a>.</p>
    </GuidePage>
  );
}
