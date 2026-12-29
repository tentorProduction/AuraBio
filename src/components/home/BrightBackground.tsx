"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Grainient = dynamic(() => import("@/components/reactbits/Grainient"), { ssr: false });
const Meteors = dynamic(() => import("@/components/home/Meteors"), { ssr: false });

/** The blue behind the public pages. The motion starts once the page has loaded, so it never slows the first view. `still` pages stay calm. */
export default function BrightBackground({ still = false }: { still?: boolean }) {
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (still) return;
    let timer = 0;
    const start = () => { timer = window.setTimeout(() => setMoving(true), 1200); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => { window.clearTimeout(timer); window.removeEventListener("load", start); };
  }, [still]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh] bg-[linear-gradient(235deg,#2070c0,#1d4ed8_35%,#1e3a8a_65%,#0b1437)]">
      {/* Grainient opens from black, so it stays hidden until that is over and then fades in. */}
      {moving && <div className="late-in absolute inset-0"><Grainient colors={["#0b1437", "#1e3a8a", "#1d4ed8", "#2563eb", "#38bdf8"]} grainAmount={0.06} speed={0.7} /></div>}
      {/* Keeps white text readable where the gradient turns light. */}
      <div className="absolute inset-0 bg-[#060c28]/35" />
      {moving && <Meteors />}
    </div>
  );
}
