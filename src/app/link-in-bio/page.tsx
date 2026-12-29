import Link from "next/link";
import GuidePage from "@/components/seo/GuidePage";
import { MAX_LINKS } from "@/lib/links";
import { pageMeta } from "@/lib/seo";

const PATH = "/link-in-bio";
const TITLE = "What is a link in bio, and how do you make one for free?";
const DESCRIPTION = "A link in bio is one small page that holds all your links. How to make one free and add it to Instagram, TikTok, X and YouTube.";
export const metadata = pageMeta(PATH, "Link in bio: what it is and how to make one free", DESCRIPTION);

const FAQS = [
  { q: "Is a link in bio free?", a: "It can be. On AuraBio your name, your page, your links and three widgets are free, and no card is needed." },
  { q: "What should I put on it?", a: "Put the one thing you want people to do first, such as your newest video or your shop. Then add your social profiles as small icons, and a way to reach you." },
  { q: "Can I add my CV?", a: "Yes. Upload a PDF of up to 5 MB and AuraBio shows it as a button. Anyone who opens your page can read it, so leave out your home address and ID numbers." },
  { q: "Do I need to know how to code?", a: "No. You pick a template, type your usernames and press save." },
];

export default function LinkInBioPage() {
  return (
    <GuidePage path={PATH} name="Link in bio guide" title={TITLE} description={DESCRIPTION} faqs={FAQS}
      lead={<p>A link in bio is one web address that opens a small page with all your other links on it. People use it because many social apps show only one or a few clickable links on a profile. You can make one free on AuraBio in a few minutes, and your address looks like aurabio.app/yourname.</p>}>
      <h2>How do I make a link in bio page?</h2>
      <ol>
        <li><Link href="/register">Claim your name</Link>. It becomes your address, so use the same name as on your socials if it is free.</li>
        <li>Open Templates in your dashboard and pick a look, or start from an empty page. You can see them all on the <Link href="/templates">templates page</Link>.</li>
        <li>Open Links and press Add link. Tap Instagram, TikTok, YouTube, WhatsApp or another platform and type your username. AuraBio fills in the icon and the address.</li>
        <li>Add a picture and one short sentence about what you do.</li>
        <li>Press save, then open your page on your phone to check it.</li>
      </ol>
      <h2>How do I add it to Instagram?</h2>
      <p>Open your Instagram profile, tap Edit profile, then Links, then Add external link. Paste your AuraBio address and save. It shows under your bio.</p>
      <h2>How do I add it to TikTok?</h2>
      <p>Open your TikTok profile and tap Edit profile. If you see a Website or Links field, paste your address there. TikTok does not give that field to every account. Without it, write your address in your bio as plain text.</p>
      <h2>How do I add it to X, YouTube and Discord?</h2>
      <ul>
        <li><b>X:</b> open your profile, press Edit profile and paste the address in Website.</li>
        <li><b>YouTube:</b> in YouTube Studio open Customization, then Profile, and add it under Links.</li>
        <li><b>Discord:</b> open User Settings, then Profiles, and paste the address in About Me.</li>
      </ul>
      <h2>What makes a good link in bio page?</h2>
      <p>Keep it short. Put your most important link at the top and give it a clear name, such as &ldquo;Watch the new video&rdquo; instead of &ldquo;Click here&rdquo;. An AuraBio page holds up to {MAX_LINKS} links, but fewer are easier to choose from. Delete links that are out of date.</p>
      <p>Then give people a reason to come back. Live widgets show new things without any work from you: if you are streaming on Twitch now, how many repositories you have on GitHub, or, with the free <Link href="/download">Windows app</Link>, the game you are playing. There is a separate guide for <Link href="/link-in-bio-for-gamers">gamers and streamers</Link>.</p>
    </GuidePage>
  );
}
