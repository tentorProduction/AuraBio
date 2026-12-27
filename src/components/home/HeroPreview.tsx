"use client";

import Image from "next/image";
import ProfileBadges from "@/components/profile/layouts/ProfileBadges";

export const AURAS = [
  { name: "Ocean", glow: "#38bdf8", from: "#0b2a63", to: "#061233" },
  { name: "Violet", glow: "#a78bfa", from: "#2e1a63", to: "#110a2e" },
  { name: "Mint", glow: "#34d399", from: "#064a3f", to: "#031f1c" },
  { name: "Ember", glow: "#fb923c", from: "#5a220c", to: "#240d05" },
  { name: "Rose", glow: "#fb7185", from: "#5c1230", to: "#240613" },
] as const;

export type Aura = (typeof AURAS)[number];

const LINKS = ["My latest video", "Listen on Spotify", "Join my Discord"];

/** A sample profile that follows the visitor's typed name and chosen colour. */
export default function HeroPreview({ name, aura }: { name: string; aura: Aura }) {
  const typed = name.trim().toLowerCase();
  const shown = typed || "nova";

  return (
    <figure className="relative mx-auto w-full max-w-[380px]" style={{ "--aura": aura.glow } as React.CSSProperties}>
      <div aria-hidden className="aura-halo" />
      <div
        className="aura-card relative overflow-hidden rounded-[28px] border border-white/15"
        style={{ backgroundColor: aura.to }}
      >
        <div className="relative h-36">
          <Image src="/showcase/nova/banner.png" alt="" fill sizes="380px" priority className="object-cover" />
          <div className="absolute inset-0 aura-tint" style={{ background: `linear-gradient(180deg, ${aura.from}66, ${aura.to})` }} />
        </div>

        <div className="relative -mt-14 flex flex-col items-center px-6 pb-7 text-center">
          <div className="aura-ring relative h-24 w-24 overflow-hidden rounded-full">
            {typed ? (
              <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-[#060b1f]" style={{ background: aura.glow }}>
                {typed[0].toUpperCase()}
              </div>
            ) : (
              <Image src="/showcase/nova/avatar.png" alt="" fill sizes="96px" priority className="object-cover" />
            )}
          </div>
          <p className="mt-4 max-w-full truncate text-2xl font-semibold tracking-tight text-white">
            {typed ? shown : "Nova"}
          </p>
          <p className="max-w-full truncate text-[13px] text-white/70">aurabio.app/{shown}</p>
          <div className="mt-3">
            <ProfileBadges
              badgeIds={["early", "premium", "verified"]}
              glowEnabled={false}
              badgeSize={19}
              monoEnabled
              monoColor="#e2e8f0"
              containerStyle="none"
              badgeSpacing={6}
            />
          </div>

          <ul className="mt-5 flex w-full flex-col gap-2.5">
            {LINKS.map((label) => (
              <li key={label} className="aura-link rounded-2xl border px-4 py-3 text-sm text-white">
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-[13px] text-white/80">
        Sample page. Type your name and pick a colour to try it.
      </figcaption>
    </figure>
  );
}
