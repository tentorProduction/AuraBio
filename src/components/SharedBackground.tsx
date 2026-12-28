"use client";

import Grainient from "@/components/reactbits/Grainient";

/** The same blue gradient as the home page, behind sign-in, account and utility pages. */
const SharedBackground = () => (
  <div aria-hidden className="fixed inset-x-0 top-0 z-0 h-[100lvh] w-full pointer-events-none">
    <Grainient colors={["#0b1437", "#1e3a8a", "#1d4ed8", "#2563eb", "#38bdf8"]} speed={0.5} />
    <div className="absolute inset-0 bg-[#060c28]/50" />
  </div>
);

export default SharedBackground;
