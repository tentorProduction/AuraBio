"use client";

import dynamic from "next/dynamic";
import Meteors from "@/components/home/Meteors";

const Grainient = dynamic(() => import("@/components/reactbits/Grainient"), { ssr: false });

/** The moving blue behind the home, pricing and download pages. */
export default function BrightBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh] bg-[linear-gradient(235deg,#2070c0,#1d4ed8_35%,#1e3a8a_65%,#0b1437)]">
      <Grainient colors={["#0b1437", "#1e3a8a", "#1d4ed8", "#2563eb", "#38bdf8"]} grainAmount={0.06} speed={0.7} />
      {/* Keeps white text readable where the gradient turns light. */}
      <div className="absolute inset-0 bg-[#060c28]/35" />
      <Meteors />
    </div>
  );
}
