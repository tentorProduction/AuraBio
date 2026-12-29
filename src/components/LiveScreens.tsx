import Image from "next/image";
import type { ReactNode } from "react";

const CODE: [string, string, string][] = [
  ["import", " { spawn } ", "from './world'"],
  ["", "", ""],
  ["const", " fox = ", "spawn('fox')"],
  ["await", " fox.", "walkTo(lake)"],
  ["if", " (night) fox.", "sleep()"],
  ["", "", ""],
  ["export default", " fox", ""],
];

function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="live-layer">
      <div className="live-title">
        <span>{title}</span>
        <svg aria-hidden viewBox="0 0 60 10" className="live-controls"><path d="M2 5h8M25 1.5h7v7h-7zM50 1.5l7 7m0-7-7 7" /></svg>
      </div>
      <div className="live-view">{children}</div>
    </div>
  );
}

/** A PC and the page that follows it. Both change every four seconds, in step (hero-swap in tailwind.css). */
export default function LiveScreens() {
  return (
    <div className="live-demo" role="img" aria-label="A PC switches from Visual Studio Code to YouTube to Minecraft, and Nova's page on the phone shows each one.">
      <div className="live-desk">
        <Screen title="Visual Studio Code">
          <div className="live-code">
            {CODE.map(([key, plain, call], i) => <p key={i}><s>{i + 1}</s><b>{key}</b>{plain}<i>{call}</i></p>)}
          </div>
        </Screen>
        <Screen title="YouTube">
          <Image src="/showcase/night.jpg" alt="" fill sizes="40rem" className="object-cover" />
          <p className="live-video">How to light a night scene<span /></p>
        </Screen>
        <Screen title="Minecraft">
          <Image src="/showcase/minecraft.jpg" alt="" fill sizes="40rem" className="object-cover" />
        </Screen>
      </div>
      <div className="live-phone">
        <Image src="/showcase/card-nova.webp" alt="" width={720} height={1170} priority unoptimized />
        <Image src="/showcase/card-nova-video.webp" alt="" width={720} height={1170} unoptimized />
        <Image src="/showcase/card-nova-game.webp" alt="" width={720} height={1170} unoptimized />
      </div>
    </div>
  );
}
