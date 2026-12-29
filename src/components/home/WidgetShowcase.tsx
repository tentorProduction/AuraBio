"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { visitorIsMoving } from "@/lib/pace";
import { GenshinLogoIcon, GitHubLogoIcon, PinterestLogoIcon, RobloxLogoIcon, SpotifyLogoIcon, TelegramLogoIcon, TikTokLogoIcon, TwitchLogoIcon } from "@/components/profile/widgets/WidgetIcons";

const CodeIcon = ({ className }: { className?: string }) => <Image src="/showcase/vscode.svg" alt="" width={28} height={28} className={className} unoptimized />;

/** Sample data. Only things that work without extra keys are shown here. */
const WIDGETS = [
  { id: "activity", label: "Coding", Icon: CodeIcon, title: "Visual Studio Code", line: "Project: tiny-games", live: "Doing now, 42m" },
  { id: "song", label: "Song", Icon: SpotifyLogoIcon, title: "Low Tide", line: "Paper Boats", live: "Listening now" },
  { id: "twitch", label: "Twitch", Icon: TwitchLogoIcon, title: "sam_plays", line: "Building a cozy farm", live: "Live, 318 watching" },
  { id: "github", label: "GitHub", Icon: GitHubLogoIcon, title: "sam-dev", line: "24 repos, 310 followers" },
  { id: "tiktok", label: "TikTok", Icon: TikTokLogoIcon, title: "sam.makes", line: "12.4K followers, 96K likes" },
  { id: "roblox", label: "Roblox", Icon: RobloxLogoIcon, title: "SamBuilds", line: "86 friends, 1.2K followers" },
  { id: "pinterest", label: "Pinterest", Icon: PinterestLogoIcon, title: "Desk setups", line: "142 pins" },
  { id: "telegram", label: "Telegram", Icon: TelegramLogoIcon, title: "Sam's notes", line: "2.1K subscribers" },
  { id: "genshin", label: "Genshin Impact", Icon: GenshinLogoIcon, title: "Sam", line: "Adventure Rank 58" },
];
const SLOTS = 3;
const EASE = [0.23, 1, 0.32, 1] as const;

export default function WidgetShowcase() {
  const [shown, setShown] = useState(["activity", "twitch", "github"]);
  const [touched, setTouched] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const inView = useInView(page, { amount: 0.3 });
  const reduced = useReducedMotion();

  // Swaps one widget at a time until the visitor picks one.
  useEffect(() => {
    if (touched || reduced || !inView) return;
    const timer = setInterval(() => !visitorIsMoving() && setShown((now) => {
      let next = WIDGETS.findIndex((w) => w.id === now[now.length - 1]);
      do next = (next + 1) % WIDGETS.length; while (now.includes(WIDGETS[next].id));
      return [...now.slice(1), WIDGETS[next].id];
    }), 2600);
    return () => clearInterval(timer);
  }, [touched, reduced, inView]);

  const toggle = (id: string) => {
    setTouched(true);
    setShown((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id].slice(-SLOTS)));
  };

  return (
    <section id="widgets" className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1fr_27rem] lg:gap-20">
      <div>
        <h2 className="text-balance text-4xl font-semibold tracking-[-0.03em] text-white md:text-6xl">A page that keeps moving.</h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">Show what you play, stream and build. Your page pulls in the new numbers, so you never type them again.</p>
        <p className="mb-3 mt-8 text-[0.9375rem] font-medium text-white">Tap to try up to three on Sam&apos;s page</p>
        <div className="flex max-w-xl flex-wrap gap-2.5">
          {WIDGETS.map(({ id, label, Icon }) => {
            const on = shown.includes(id);
            return (
              <button key={id} type="button" aria-pressed={on} onClick={() => toggle(id)} className={`press flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-[0.9375rem] font-medium ${on ? "bg-white text-[#0b1437]" : "bg-[#0b1437]/60 text-white hover:bg-[#0b1437]/85"}`}>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101a38] text-white"><Icon className="h-4 w-4" /></span>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={page} className="relative mx-auto w-full max-w-[27rem] overflow-hidden rounded-[2rem] border-2 border-[#7dbcff] bg-[#0a1424] px-5 pb-3 pt-24 shadow-[0_40px_80px_-30px_rgb(3_7_30/0.9)]">
        <Image src="/showcase/lake.webp" alt="" fill sizes="27rem" className="object-cover object-top" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-transparent to-[#0a1424]/85 to-60%" />
        <div className="relative flex flex-col items-center text-center">
          <Image src="/pfp/fox.webp" alt="" width={92} height={92} className="rounded-full ring-4 ring-black/30" />
          <p className="mt-3 text-2xl font-semibold text-white">Sam</p>
          <p className="mt-0.5 text-[0.9375rem] text-white/90">Makes small games after dark.</p>
        </div>
        {/* Fixed height, so the page does not jump when a widget comes or goes. */}
        <ul className="relative mt-6 h-[17.25rem]" aria-label="Widgets on this page">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((id) => {
              const { Icon, title, line, live } = WIDGETS.find((w) => w.id === id)!;
              return (
                <motion.li
                  key={id}
                  layout={!reduced}
                  initial={{ opacity: 0, y: reduced ? 0 : 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduced ? 0 : -16 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="mb-3 flex h-20 w-full items-center gap-3.5 rounded-2xl border border-white/12 bg-[#0b0f1a]/90 px-3.5 text-left"
                >
                  <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white"><Icon className="h-7 w-7" /></span>
                  <span className="min-w-0">
                    {live && <span className="flex items-center gap-1.5 text-xs text-[#9ae6b4]"><span aria-hidden className="activity-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />{live}</span>}
                    <span className="block truncate text-base font-medium text-white">{title}</span>
                    <span className="block truncate text-[0.8125rem] text-white/80">{line}</span>
                  </span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}
