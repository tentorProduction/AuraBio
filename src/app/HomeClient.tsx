"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TopFade from "@/components/ui/top-fade";
import FaqShowcase from "@/components/home/FaqShowcase";
import PlanShowcase from "@/components/home/PlanShowcase";
import ClaimBar from "@/components/home/ClaimBar";
import Hero from "@/components/home/Hero";
import Meteors from "@/components/home/Meteors";

const Grainient = dynamic(() => import("@/components/reactbits/Grainient"), { ssr: false });
const WidgetShowcase = dynamic(() => import("@/components/home/WidgetShowcase"), { ssr: false });
const LinksShowcase = dynamic(() => import("@/components/home/LinksShowcase"), { ssr: false });

export default function Home() {
  const [username, setUsername] = useState("");

  return (
    <main className="home-bright min-h-screen relative overflow-x-clip">
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh]">
        <Grainient
          colors={["#0b1437", "#1e3a8a", "#1d4ed8", "#2563eb", "#38bdf8"]}
          angle={55}
          flow={0.8}
          silk={0.35}
          grainAmount={0.06}
          speed={0.7}
        />
        {/* Keeps white text readable where the gradient turns light. */}
        <div className="absolute inset-0 bg-[#060c28]/35" />
        <Meteors />
      </div>
      <TopFade />
      <Navbar />

      <Hero username={username} onUsername={setUsername} />

      <div className="relative z-10">
        <WidgetShowcase />
      </div>

      <div className="relative z-10">
        <LinksShowcase />
      </div>

      <div className="relative z-10">
        <PlanShowcase />
      </div>

      <div className="relative z-10">
        <FaqShowcase />
      </div>

      <section className="relative z-10 flex flex-col items-center px-5 py-24 text-center sm:py-32">
        <h2 className="max-w-3xl text-balance text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-white">
          Your name is waiting.
        </h2>
        <p className="mt-5 mb-9 text-lg text-white/90">Claim it and publish in minutes. No code needed.</p>
        <ClaimBar id="footer-username" value={username} onChange={setUsername} />
      </section>

      <Footer />
    </main>
  );
}
