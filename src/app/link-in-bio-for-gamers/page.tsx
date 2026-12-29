import Image from "next/image";
import Link from "next/link";
import GuidePage from "@/components/seo/GuidePage";
import { pageMeta } from "@/lib/seo";

const PATH = "/link-in-bio-for-gamers";
const TITLE = "A free link in bio for gamers and streamers";
const DESCRIPTION = "Make a free gamer bio page that shows if you are live on Twitch and which game you have open. Works in Discord, TikTok and Steam profiles.";
export const metadata = pageMeta(PATH, "Free link in bio for gamers and streamers", DESCRIPTION);

const FAQS = [
  { q: "Can my bio page show the game I am playing?", a: "Yes. Install the free AuraBio app for Windows and connect it to your account. While a game you allowed is open, your page shows its name. It stops when you close the game." },
  { q: "Can my page show when I am live on Twitch?", a: "Yes. Add the Twitch widget and type your Twitch name. You do not have to change your page before each stream." },
  { q: "Can I use it as my Discord bio?", a: "Yes. Paste your AuraBio address in About Me in your Discord profile. It becomes a link that anyone can open." },
  { q: "Is it free?", a: "Yes. Links, fonts, colors, layouts, one background, one song and three widgets are free. Effects such as snow, glitching names and cursor trails are part of Premium." },
];

const PICKS = [
  { slug: "photo-neon-cloak", name: "Neon Cloak", alt: "Neon Cloak template: a cloaked figure in neon rain" },
  { slug: "photo-storm-dragon", name: "Storm Dragon", alt: "Storm Dragon template: a dragon in a storm" },
  { slug: "photo-red-moon", name: "Red Moon", alt: "Red Moon template: a red moon and sharp red buttons" },
];

export default function GamersPage() {
  return (
    <GuidePage path={PATH} name="Link in bio for gamers" title={TITLE} description={DESCRIPTION} faqs={FAQS}
      lead={<p>A gamer bio page puts your Twitch, Discord, YouTube and game profiles behind one address. On AuraBio the page is free, and it can show by itself when you are live on Twitch and which game you have open.</p>}>
      <h2>What can a gamer bio page show?</h2>
      <ul>
        <li><b>The game you have open.</b> The free <Link href="/download">Windows app</Link> sends its name to your page. You choose which games and apps it may show.</li>
        <li><b>Your Twitch channel,</b> and if you are streaming now.</li>
        <li><b>Your Roblox profile</b> or your <b>Genshin Impact</b> account, as a card that updates by itself.</li>
        <li><b>All your links,</b> such as Discord, Steam, YouTube, Kick and TikTok, as icons or wide buttons.</li>
        <li><b>Your own song</b> with a player, and a picture or GIF as the background.</li>
      </ul>
      <h2>Which templates fit a gaming page?</h2>
      <p>These three are dark and move. All of them are on the <Link href="/templates">templates page</Link>, with a note on which ones use Premium effects.</p>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {PICKS.map((t) => (
          <Link key={t.slug} href={`/template/${t.slug}`} className="block">
            <Image src={`/thumbs/v3/${t.slug}.jpg`} alt={t.alt} width={660} height={1200} unoptimized className="h-auto w-full rounded-2xl ring-1 ring-white/15" />
            <span className="mt-2 block text-sm">{t.name}</span>
          </Link>
        ))}
      </div>
      <h2>How do I set it up?</h2>
      <ol>
        <li><Link href="/register" prefetch={false}>Claim your name</Link>. Your gamer tag works well if it is free.</li>
        <li>Apply a template in your dashboard.</li>
        <li>Open Links and add your platforms by typing your usernames.</li>
        <li>Open Widgets and add Twitch, Roblox or Genshin Impact. Three widgets are free.</li>
        <li>To show the game you play, install the Windows app from the <Link href="/download">download page</Link> and connect it once.</li>
      </ol>
      <h2>Where do I put the address?</h2>
      <ul>
        <li><b>Discord:</b> User Settings, Profiles, About Me.</li>
        <li><b>Twitch:</b> a panel under your stream, or the social links in your channel settings.</li>
        <li><b>Steam:</b> Edit Profile, then the summary text.</li>
        <li><b>TikTok, Instagram and YouTube:</b> the steps are in the <Link href="/link-in-bio">link in bio guide</Link>.</li>
      </ul>
      <h2>Is it safe to show what I play?</h2>
      <p>The app sends the name of the game or app in front, and only the ones you switched on. You can pause it at any time. The <Link href="/download">download page</Link> lists everything it sends and what it never does.</p>
      <p>Looking at other services too? See how AuraBio compares with <Link href="/guns-lol-alternative">guns.lol</Link> and <Link href="/linktree-alternative">Linktree</Link>.</p>
    </GuidePage>
  );
}
