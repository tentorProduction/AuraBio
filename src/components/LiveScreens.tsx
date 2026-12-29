import Image from "next/image";
import type { ReactNode } from "react";

const CODE = [
  ["const", " fox = ", "spawn", "('fox')"],
  ["await", " fox.", "walkTo", "(lake)"],
  ["if", " (night) fox.", "sleep", "()"],
  ["export", " default ", "game", ""],
];

function Win({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="live-win">
        <p className="live-bar">{title}</p>
        <div className="live-body">{children}</div>
      </div>
    </div>
  );
}

/** What is open on the PC, and the page that follows it. All parts share one 12 second loop in tailwind.css. */
export default function LiveScreens() {
  return (
    <div className="live-screens" role="img" aria-label="Three programs open on a PC. Each time another one comes to the front, Nova's page shows it.">
      <Win title="Visual Studio Code">
        <div className="live-code">{CODE.map(([a, b, c, d]) => <p key={c}><b>{a}</b>{b}<i>{c}</i>{d}</p>)}</div>
      </Win>
      <Win title="YouTube">
        <Image src="/showcase/night.jpg" alt="" fill sizes="30rem" className="object-cover" />
        <p className="live-video">How to light a night scene<span /></p>
      </Win>
      <Win title="Minecraft">
        <Image src="/showcase/minecraft.jpg" alt="" fill sizes="30rem" className="object-cover" />
      </Win>
      <svg viewBox="0 0 100 92" className="live-beams" aria-hidden>
        <path pathLength="1" d="M44 16C60 16 52 60 68 63" /><path pathLength="1" d="M48 46C58 46 56 62 68 63" /><path pathLength="1" d="M52 76C60 76 58 64 68 63" />
      </svg>
      <div className="live-page">
        <div className="hero-card">
          <Image src="/showcase/card-nova.webp" alt="" width={720} height={1170} priority unoptimized />
          <Image src="/showcase/card-nova-video.webp" alt="" width={720} height={1170} unoptimized />
          <Image src="/showcase/card-nova-game.webp" alt="" width={720} height={1170} unoptimized />
        </div>
      </div>
    </div>
  );
}
