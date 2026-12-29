"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useInView, useReducedMotion } from "framer-motion";

/** One moment of the tutorial. `aim` names the thing the cursor goes to and clicks. `look` keeps a window still between moments. */
interface Moment {
  say: string;
  look: string;
  scene: ReactNode;
  aim?: string;
  ms?: number;
}

const CODE = "4F9-A2C";

function Browser({ address, children }: { address: ReactNode; children: ReactNode }) {
  return (
    <div className="glow-window flex h-full w-full max-w-[44rem] flex-col bg-[#0f1b45]">
      <div className="flex items-center gap-3 bg-[#1b2a5e] px-3 py-2">
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-white/70"><path d="M15 18l-6-6 6-6" /></svg>
        <span className="flex-1 truncate rounded-full bg-[#0c1329] px-3.5 py-1.5 text-[0.8125rem] text-white/90">{address}</span>
      </div>
      <div className="relative flex-1">{children}</div>
    </div>
  );
}

const Fake = ({ aim, quiet, children }: { aim?: string; quiet?: boolean; children: ReactNode }) => (
  <span data-aim={aim} className={`inline-block rounded-lg px-4 py-2.5 text-center text-sm font-medium ${quiet ? "bg-white/12 text-white" : "bg-[#2563eb] text-white"}`}>{children}</span>
);

function DownloadPage({ file }: { file?: string }) {
  return (
    <Browser address="aurabio.app/download">
      <div className="flex h-full flex-col justify-center px-6 sm:px-12">
        <p className="max-w-xs text-2xl font-semibold leading-tight sm:text-3xl">Show what you&apos;re doing, live.</p>
        <div className="mt-5 flex flex-wrap gap-2.5"><Fake aim="exe">Download for Windows</Fake><Fake aim="zip" quiet>Browser extension</Fake></div>
      </div>
      {file && (
        <div className="absolute right-3 top-2 w-56 rounded-xl bg-[#24315a] p-3 text-left shadow-xl">
          <p className="text-[0.8125rem] text-white/75">Downloads</p>
          <p data-aim="file" className="mt-1.5 truncate rounded-lg bg-white/10 px-3 py-2.5 text-sm">{file}</p>
        </div>
      )}
    </Browser>
  );
}

function Protected({ more }: { more?: boolean }) {
  return (
    <div className="glow-window flex h-full max-h-80 w-full max-w-md flex-col bg-[#0a63b8] p-6 text-left">
      <p className="text-2xl">Windows protected your PC</p>
      <p className="mt-3 text-[0.9375rem] leading-relaxed">This app is new, so Windows does not know it yet.</p>
      {more ? <p className="mt-3 text-[0.9375rem]">App: AuraBio.exe</p> : <p className="mt-3"><span data-aim="more" className="text-[0.9375rem] underline">More info</span></p>}
      <p className="mt-auto flex justify-end gap-2.5 text-sm">
        {more && <span data-aim="run" className="border-2 border-white px-5 py-2">Run anyway</span>}
        <span className="border-2 border-white/60 px-5 py-2">Don&apos;t run</span>
      </p>
    </div>
  );
}

function AppWindow({ children }: { children: ReactNode }) {
  return <div className="glow-window flex w-full max-w-80 flex-col items-start justify-center bg-linear-160 from-[#1d4ed8] via-[#12225c] via-40% to-[#0b1437] p-6 text-left">{children}</div>;
}

const Welcome = ({ title }: { title: string }) => (
  <AppWindow>
    <Image src="/Favicon.png" alt="" width={44} height={44} />
    <p className="mb-5 mt-4 text-xl font-semibold leading-snug">{title}</p>
    <Fake aim="connect">Connect to AuraBio</Fake>
  </AppWindow>
);

const SameCode = () => (
  <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-3 sm:flex-row sm:items-stretch sm:gap-5">
    <AppWindow>
      <p className="text-[0.9375rem] text-white/85">Say yes in your browser</p>
      <p className="mt-1.5 text-3xl font-semibold tabular-nums tracking-wide">{CODE}</p>
    </AppWindow>
    <div className="glow-window w-full max-w-80 bg-[#0f1b45] p-6 text-center">
      <p className="text-[0.9375rem] text-white/85">Check for the same code</p>
      <p className="mb-4 mt-1.5 text-3xl font-semibold tabular-nums tracking-wide">{CODE}</p>
      <Fake aim="yes">Yes, connect</Fake>
    </div>
  </div>
);

/** A real page, as on the home page. */
const LivePage = ({ picture }: { picture: string }) => (
  <div className="w-52 sm:w-64"><div className="hero-card"><Image src={picture} alt="" width={720} height={1170} unoptimized /></div></div>
);

function Extensions({ on }: { on?: boolean }) {
  return (
    <Browser address="chrome://extensions">
      <div className="p-5 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xl font-semibold">Extensions</p>
          <p className="flex items-center gap-3 text-sm">Developer mode
            <span data-aim="mode" className={`flex h-6 w-11 items-center rounded-full p-1 ${on ? "justify-end bg-[#38bdf8]" : "bg-white/25"}`}><span className="h-4 w-4 rounded-full bg-white" /></span>
          </p>
        </div>
        {on && <p className="activity-in mt-6"><Fake aim="load">Load unpacked</Fake></p>}
      </div>
    </Browser>
  );
}

const Folder = ({ menu }: { menu?: boolean }) => (
  <div className="glow-window relative flex h-full max-h-80 w-full max-w-lg flex-col bg-[#0f1b45] text-left">
    <p className="border-b border-white/10 px-5 py-3 text-sm">{menu ? "Downloads" : "Choose the extension folder"}</p>
    <p className="m-3 rounded-lg bg-white/12 px-4 py-2.5 text-[0.9375rem]">aurabio-extension{menu && ".zip"}</p>
    {menu ? (
      <div className="ml-24 w-44 rounded-lg bg-[#2b3868] py-1.5 text-sm shadow-xl">
        <p className="px-4 py-2">Open</p><p data-aim="extract" className="bg-white/12 px-4 py-2">Extract All</p><p className="px-4 py-2">Copy</p>
      </div>
    ) : <p className="mt-auto p-4 text-right"><Fake aim="select">Select Folder</Fake></p>}
  </div>
);

const TUTORIALS: { name: string; moments: Moment[] }[] = [
  {
    name: "Windows app",
    moments: [
      { say: "Press Download for Windows.", look: "page", aim: "exe", scene: <DownloadPage /> },
      { say: "Open the file you just downloaded.", look: "page", aim: "file", scene: <DownloadPage file="AuraBio.exe" /> },
      { say: "Windows may stop a new app. If you got it from this page, press More info.", look: "warn", aim: "more", ms: 3000, scene: <Protected /> },
      { say: "Now press Run anyway.", look: "warn", aim: "run", scene: <Protected more /> },
      { say: "Press Connect to AuraBio. Your browser opens.", look: "app", aim: "connect", scene: <Welcome title="Show what you're doing" /> },
      { say: "Same code in both places? Press Yes, connect.", look: "code", aim: "yes", ms: 3000, scene: <SameCode /> },
      { say: "Done. Your page shows the app or game you have open.", look: "live", ms: 3200, scene: <LivePage picture="/showcase/card-nova.webp" /> },
    ],
  },
  {
    name: "Browser extension",
    moments: [
      { say: "Press Browser extension and download the file.", look: "page", aim: "zip", scene: <DownloadPage /> },
      { say: "Right-click the file and choose Extract All.", look: "zip", aim: "extract", scene: <Folder menu /> },
      { say: "Open chrome://extensions and switch on Developer mode.", look: "ext", aim: "mode", ms: 3000, scene: <Extensions /> },
      { say: "Press Load unpacked.", look: "ext", aim: "load", scene: <Extensions on /> },
      { say: "Choose the folder you extracted.", look: "pick", aim: "select", scene: <Folder /> },
      { say: "Open the extension and press Connect to AuraBio.", look: "app", aim: "connect", scene: <Welcome title="Show what you play" /> },
      { say: "Same code in both places? Press Yes, connect.", look: "code", aim: "yes", ms: 3000, scene: <SameCode /> },
      { say: "Done. Your page shows the video or song that plays.", look: "live", ms: 3200, scene: <LivePage picture="/showcase/card-nova-video.webp" /> },
    ],
  },
];

const FRONT = "perspective(1500px) rotateX(9deg) rotateY(-9deg) scale(1.04)";

/** A walkthrough that plays like a video, drawn live so the text stays sharp. The click is the clock: when its animation ends, the next moment starts. */
export default function SetupTutorial() {
  const [tab, setTab] = useState(0);
  const [at, setAt] = useState(0);
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [view, setView] = useState({ camera: FRONT, x: 0, y: 0 });
  const camera = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { amount: 0.35 });
  const reduced = useReducedMotion();
  const playing = wanted ?? !reduced;
  const run = playing && inView ? "running" : "paused";

  const { moments } = TUTORIALS[tab];
  const { say, look, scene, aim, ms = 2200 } = moments[at];
  const open = (nextTab: number, moment: number) => { setTab(nextTab); setAt(moment); };

  // Moves the cursor to the target and the camera in on it. Offsets ignore transforms, so they hold while the camera moves.
  const point = () => {
    const box = camera.current;
    const target = aim ? box?.querySelector<HTMLElement>(`[data-aim="${aim}"]`) : null;
    if (!box || !target) return setView((v) => ({ ...v, camera: FRONT }));
    let x = target.offsetWidth * 0.6;
    let y = target.offsetHeight * 0.6;
    for (let el: HTMLElement | null = target; el && el !== box; el = el.offsetParent as HTMLElement | null) { x += el.offsetLeft; y += el.offsetTop; }
    const dx = x / box.offsetWidth - 0.5;
    const dy = y / box.offsetHeight - 0.5;
    const [follow, zoom] = box.offsetWidth > 600 ? [48, 1.22] : [16, 1.04];
    setView({ x, y, camera: `perspective(1500px) translate(${-dx * follow}%, ${-dy * follow * 0.6}%) rotateX(${5 - dy * 10}deg) rotateY(${dx * 22}deg) scale(${zoom})` });
  };
  useLayoutEffect(point, [aim, at, tab]);
  const latest = useRef(point);
  useEffect(() => { latest.current = point; });
  useEffect(() => {
    const watch = new ResizeObserver(() => latest.current());
    if (stage.current) watch.observe(stage.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div className="text-white">
      <div role="group" aria-label="Choose a tutorial" className="mx-auto flex w-fit gap-1 rounded-full bg-[#0b1437]/70 p-1">
        {TUTORIALS.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={tab === i} onClick={() => open(i, 0)} className={`press min-h-10 cursor-pointer rounded-full px-5 text-[0.9375rem] font-medium ${tab === i ? "bg-white text-[#0b1437]" : "text-white hover:bg-white/10"}`}>{name}</button>
        ))}
      </div>

      <div ref={stage} aria-hidden className="relative h-[27rem] select-none sm:h-[33rem]">
        <div ref={camera} className="tutorial-camera relative h-full" style={{ transform: view.camera }}>
          <div key={`${tab}-${look}`} className="tutorial-in flex h-full items-center justify-center py-8 sm:py-14">{scene}</div>
          <div className={`tutorial-cursor pointer-events-none absolute left-0 top-0 ${aim ? "" : "opacity-0"}`} style={{ transform: `translate(${view.x}px, ${view.y}px)` }}>
            <span key={`${tab}-${at}`} className="tutorial-click" style={{ animationDuration: `${ms}ms`, animationPlayState: run }} onAnimationEnd={() => setAt((at + 1) % moments.length)} />
            <svg width="32" height="32" viewBox="0 0 24 24" className="relative drop-shadow-[0_3px_6px_rgb(0_0_0/0.6)]"><path d="M3 2 20 10l-7.6 1.9L9 19.5 3 2z" fill="#fff" stroke="#0a0a0c" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </div>

      <div className="relative mx-auto flex min-h-16 max-w-2xl items-center justify-center gap-4">
        <button type="button" onClick={() => setWanted(!playing)} aria-label={playing ? "Pause tutorial" : "Play tutorial"} className="press flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#0b1437] hover:bg-[#dbeafe]">
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} /></svg>
        </button>
        <p className="text-balance text-xl font-semibold leading-snug tracking-tight sm:text-2xl">{say}</p>
      </div>
    </div>
  );
}
