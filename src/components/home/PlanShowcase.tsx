"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FREE_FEATURES, PREMIUM_FEATURES } from "@/lib/plan-features";

const EASE = [0.22, 1, 0.36, 1] as const;

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function CrownIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 512 512" fill="#3b82f6" aria-hidden="true">
      <path d="M396.31 32H264l84.19 112.26L396.31 32Zm-280.62 0 48.12 112.26L248 32H115.69ZM256 74.67 192 160h128l-64-85.33Zm166.95-23.61L376.26 160H488L422.95 51.06Zm-333.9 0L23 160h112.74L89.05 51.06ZM146.68 192H24l222.8 288h.53L146.68 192Zm218.64 0L264.67 480h.53L488 192H365.32Zm-35.93 0H182.61L256 400l73.39-208Z" />
    </svg>
  );
}

const FREE_PICKS = FREE_FEATURES;
const PREMIUM_PICKS = PREMIUM_FEATURES;

export default function PlanShowcase() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24 lg:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 38% at 50% 35%, rgba(59,130,246,0.1) 0%, transparent 70%)",
        }}
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 flex flex-col items-center text-center">
        <h2 className="text-balance text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-white">
          Start free. Upgrade once.
        </h2>
        <p className="mt-5 max-w-xl text-white/90 text-lg leading-relaxed text-center">
          One payment for Premium. No monthly bill.
        </p>

        <div className="w-full max-w-3xl mt-16 grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch text-left">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="w-full bg-[#0c0c0c] border border-white/5 rounded-[20px] p-6 shadow-sm flex flex-col"
          >
            <p className="text-[14px] font-normal text-white/90 tracking-tight mb-1">Free</p>
            <p className="text-[12.5px] font-light text-white/40 mb-4">Everything you need to start.</p>
            <div className="flex items-baseline gap-1.5 mb-6">
              <span className="text-4xl font-medium text-white">$0</span>
              <span className="text-sm font-light text-white/40">/ forever</span>
            </div>
            <ul className="flex flex-col gap-3 mb-8">
              {FREE_PICKS.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[14px] text-white/90">
                  <CheckIcon />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/register"
              className="mt-auto w-full text-center border border-white/30 hover:bg-white/10 text-white font-medium rounded-xl py-3 text-sm press cursor-pointer"
            >
              Claim your link
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="w-full bg-[#0c0c0c] border border-[#3b82f6]/40 rounded-[20px] p-6 flex flex-col relative overflow-hidden shadow-[0_0_30px_rgba(59,130,246,0.12)]"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-[#3b82f6]/[0.07] via-transparent to-transparent pointer-events-none" />
            <div className="relative flex flex-col h-full">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[14px] font-normal text-white/90 tracking-tight flex items-center gap-2">
                  <CrownIcon />
                  Premium
                </p>
                <span className="text-[11px] font-medium text-white bg-[#3b82f6] rounded-full px-2.5 py-0.5">
                  Recommended
                </span>
              </div>
              <p className="text-[12.5px] font-light text-white/40 mb-4">Unlock everything, no limits.</p>
              <div className="flex items-baseline gap-1.5 mb-6">
                <span className="text-4xl font-medium text-white">$4.49</span>
                <span className="text-sm font-light text-white/40">/ lifetime</span>
              </div>
              <ul className="flex flex-col gap-3 mb-8">
                {PREMIUM_PICKS.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14px] text-white/90">
                    <CheckIcon />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/pricing"
                className="mt-auto w-full text-center bg-white hover:bg-[#dbeafe] text-[#0b1437] font-semibold rounded-xl py-3 text-sm press cursor-pointer"
              >
                Get Premium
              </Link>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8"
        >
          <Link href="/pricing" className="text-[13px] font-light text-white/40 hover:text-white/80 transition-colors cursor-pointer">
            View full pricing <span aria-hidden="true">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
