"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSiteStatus } from "@/components/SiteStatusProvider";
import { HOME_FAQS } from "./faq-data";

const EASE = [0.22, 1, 0.36, 1] as const;

function FaqRow({
  q,
  a,
  open,
  onToggle,
  index,
  last,
}: {
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
  index: number;
  last: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: EASE }}
      className={last ? "" : "border-b border-white/[0.07]"}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-6 py-5 text-left cursor-pointer group"
      >
        <span
          className={`text-base font-medium tracking-tight transition-colors ${
            open ? "text-white" : "text-white/75 group-hover:text-white"
          }`}
        >
          {q}
        </span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className={`shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
            open ? "border-[#3b82f6]/40 bg-[#3b82f6]/15 text-white" : "border-white/10 bg-white/[0.03] text-white/50 group-hover:text-white"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="pb-6 pr-6 sm:pr-10 text-[0.9375rem] leading-relaxed text-white/85">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FaqShowcase() {
  const status = useSiteStatus();
  const faqs = HOME_FAQS.filter((f) => !f.needs || status[f.needs]);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section id="faq" className="relative overflow-hidden py-16 sm:py-24 lg:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(45% 35% at 50% 30%, rgba(59,130,246,0.1) 0%, transparent 70%)",
        }}
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 flex flex-col items-center">
        <h2 className="text-balance text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-white">
          Questions? Answers.
        </h2>
        <p className="mt-5 max-w-xl text-white/90 text-lg leading-relaxed text-center">
          Everything people usually ask before claiming a link.
        </p>

        <div className="w-full max-w-2xl mt-12 rounded-[20px] border border-white/5 bg-[#0c0c0c] px-4 sm:px-6 shadow-sm">
          {faqs.map((f, i) => (
            <FaqRow
              key={f.q}
              q={f.q}
              a={f.a}
              index={i}
              last={i === faqs.length - 1}
              open={openIdx === i}
              onToggle={() => setOpenIdx(openIdx === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
