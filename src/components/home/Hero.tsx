"use client";

import Image from "next/image";
import ClaimBar from "@/components/home/ClaimBar";

/** Real AuraBio pages, back to front. The front one has a picture for each thing Nova does. */
const CARDS = [
  { src: "/showcase/card-kai.webp", alt: "Kai's page: a foggy forest in black and white with three link buttons" },
  { src: "/showcase/card-vex.webp", alt: "Vex's page: a glass card over a lake at dusk" },
  { src: "/showcase/card-nova.webp", alt: "Nova's page: city lights, and a live card that says Visual Studio Code", more: ["/showcase/card-nova-video.webp", "/showcase/card-nova-game.webp"] },
];

export default function Hero({ username, onUsername }: { username: string; onUsername: (next: string) => void }) {
  return (
    <>
      <section className="relative z-10 mx-auto grid grid-cols-1 w-full max-w-7xl items-center gap-12 px-5 pt-32 sm:px-6 lg:min-h-[100svh] lg:grid-cols-[1fr_1.35fr] lg:gap-8 lg:pt-24">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="hero-in text-balance text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
            Your link in bio. Your world.
          </h1>
          <p className="hero-in [animation-delay:80ms] mt-5 max-w-md text-balance text-lg leading-relaxed text-white/85">
            One free page for everything you make, play and share.
          </p>
          <div className="hero-in [animation-delay:160ms] mt-9 flex w-full justify-center lg:justify-start">
            <ClaimBar id="hero-username" value={username} onChange={onUsername} />
          </div>
        </div>

        <div className="hero-cards">
          {CARDS.map((card) => (
            <div key={card.src}>
              <div className="hero-card">
                <Image src={card.src} alt={card.alt} width={720} height={1170} priority unoptimized />
                {card.more?.map((src) => <Image key={src} src={src} alt="" width={720} height={1170} unoptimized />)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-5xl px-5 pb-10 pt-24 text-center sm:px-6">
        <h2 className="text-balance text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-white">Run it all from one dashboard.</h2>
        <p className="mx-auto mt-4 max-w-md text-lg text-white/85">Change your page, and see who came by.</p>
        <Image src="/showcase/dashboard.webp" alt="The AuraBio dashboard with visit totals and a weekly views chart" width={1095} height={684} unoptimized
          className="mt-10 block h-auto w-full rounded-2xl ring-1 ring-white/15 shadow-[0_40px_90px_-35px_rgb(2_6_23/0.9)]" />
      </section>
    </>
  );
}
