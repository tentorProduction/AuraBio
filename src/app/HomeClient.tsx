"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TopFade from "@/components/ui/top-fade";
import FaqShowcase from "@/components/home/FaqShowcase";
import PlanShowcase from "@/components/home/PlanShowcase";
import ClaimBar from "@/components/home/ClaimBar";
import LinksShowcase from "@/components/home/LinksShowcase";
import WidgetShowcase from "@/components/home/WidgetShowcase";
import Hero from "@/components/home/Hero";
import BrightBackground from "@/components/home/BrightBackground";


export default function Home() {
  const [username, setUsername] = useState("");

  return (
    <main className="home-bright min-h-screen relative overflow-x-clip">
      <BrightBackground />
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
