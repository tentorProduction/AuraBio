"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TopFade from "@/components/ui/top-fade";
import FaqShowcase from "@/components/home/FaqShowcase";
import PlanShowcase from "@/components/home/PlanShowcase";
import ClaimBar from "@/components/home/ClaimBar";
import HeroPreview, { AURAS, type Aura } from "@/components/home/HeroPreview";
import Meteors from "@/components/home/Meteors";

const Grainient = dynamic(() => import("@/components/reactbits/Grainient"), { ssr: false });
const WidgetShowcase = dynamic(() => import("@/components/home/WidgetShowcase"), { ssr: false });
const LinksShowcase = dynamic(() => import("@/components/home/LinksShowcase"), { ssr: false });

export default function Home() {
  const [username, setUsername] = useState("");
  const [aura, setAura] = useState<Aura>(AURAS[0]);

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

      <section className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-14 px-5 sm:px-6 pt-32 pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:pt-28">
        <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="hero-in text-[clamp(2.25rem,9vw,4.25rem)] lg:text-[clamp(3rem,4.6vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-white">
            Everything you are.
            <span className="block text-[#bae6fd]">In one aura.</span>
          </h1>
          <p className="hero-in [animation-delay:80ms] mt-6 max-w-[34rem] text-lg leading-relaxed text-white/90 sm:text-xl">
            Your links, live widgets, colors and motion on one page that looks like you. Free to start.
          </p>
          <div className="hero-in [animation-delay:160ms] mt-9 flex w-full justify-center lg:justify-start">
            <ClaimBar id="hero-username" value={username} onChange={setUsername} />
          </div>
          <div className="hero-in [animation-delay:240ms] mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <span id="aura-label" className="text-sm text-white/85">Pick your aura</span>
            <div role="radiogroup" aria-labelledby="aura-label" className="flex gap-2.5">
              {AURAS.map((a) => (
                <button
                  key={a.name}
                  type="button"
                  role="radio"
                  aria-checked={a.name === aura.name}
                  aria-label={a.name}
                  title={a.name}
                  onClick={() => setAura(a)}
                  className="press swatch h-8 w-8 rounded-full cursor-pointer"
                  style={{ background: a.glow }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="hero-in min-w-0 [animation-delay:200ms]">
          <HeroPreview name={username} aura={aura} />
        </div>
      </section>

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
