"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useUnsavedChanges } from "./UnsavedChangesProvider";
import { type Currency } from "@/lib/payments/plans";
import { currenciesFor } from "@/lib/plan-features";
import { useSiteStatus } from "@/components/SiteStatusProvider";
import PlanCards, { FREE_BUTTON, PREMIUM_BUTTON } from "@/components/PlanCards";

const DIAMOND_PATH =
  "M396.31 32H264l84.19 112.26L396.31 32Zm-280.62 0 48.12 112.26L248 32H115.69ZM256 74.67 192 160h128l-64-85.33Zm166.95-23.61L376.26 160H488L422.95 51.06Zm-333.9 0L23 160h112.74L89.05 51.06ZM146.68 192H24l222.8 288h.53L146.68 192Zm218.64 0L264.67 480h.53L488 192H365.32Zm-35.93 0H182.61L256 400l73.39-208Z";

export default function PremiumUpsellCard({
  description = "Premium adds every effect, 10 widgets and 5 backgrounds. You pay once.",
}: {
  description?: string;
}) {
  const router = useRouter();
  const unsavedChanges = useUnsavedChanges();
  const [compareOpen, setCompareOpen] = useState(false);
  const goCheckout = () => {
    if (unsavedChanges?.isDirty) {
      unsavedChanges.block();
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="bg-[#0c0c0c] border border-white/5 rounded-[20px] p-6 shadow-sm relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#3b82f6]/[0.08] via-transparent to-transparent pointer-events-none" />
      <div className="relative flex flex-col gap-1">
        <span className="flex items-center gap-2 text-[14px] font-medium text-white/90 tracking-tight">
          <svg width="14" height="14" viewBox="0 0 512 512" fill="#3b82f6" aria-hidden="true">
            <path d={DIAMOND_PATH} />
          </svg>
          Upgrade to Premium
        </span>
        <p className="text-[12.5px] font-normal text-white/40 leading-relaxed">{description}</p>
        <div className="flex items-center gap-2.5 mt-3.5">
          <button
            type="button"
            onClick={goCheckout}
            className="bg-[#3b82f6] hover:bg-[#3b82f6]/85 text-white text-[13px] font-medium rounded-xl px-4 py-2 transition-colors cursor-pointer"
          >
            Upgrade
          </button>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="bg-white/[0.06] border border-white/10 hover:bg-white/[0.09] text-white/80 text-[13px] font-normal rounded-xl px-4 py-2 transition-colors cursor-pointer"
          >
            Compare Plans
          </button>
        </div>
      </div>

      <AnimatePresence>
        {compareOpen && <ComparePlansModal onClose={() => setCompareOpen(false)} onPurchase={goCheckout} />}
      </AnimatePresence>
    </div>
  );
}

function ComparePlansModal({ onClose, onPurchase }: { onClose: () => void; onPurchase: () => void }) {
  const status = useSiteStatus();
  const [currency, setCurrency] = useState<Currency>("USD");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-plans-title"
        className="w-[min(760px,94vw)] max-h-[90vh] overflow-y-auto bg-[#0c0c0c] border border-white/10 rounded-[20px] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="compare-plans-title" className="text-[15px] font-normal text-white/90 tracking-tight">
              Compare plans
            </h2>
            <p className="text-[12px] text-white/40 mt-1">One payment, no renewals.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full bg-white/[0.03] border border-white/5 p-1">
              {currenciesFor(status).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  aria-pressed={currency === c}
                  className={`rounded-full px-3 py-1 text-[12px] font-normal transition-colors cursor-pointer ${
                    currency === c ? "bg-[#3b82f6]/20 text-white" : "text-white/45 hover:text-white/75"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="shrink-0 w-7 h-7 rounded-lg hover:bg-white/5 flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <PlanCards
          pictures={false}
          currency={currency}
          free={<button type="button" onClick={onClose} className={FREE_BUTTON}>Stay on Free</button>}
          premium={<button type="button" onClick={onPurchase} className={PREMIUM_BUTTON}>Get Premium</button>}
        />
      </motion.div>
    </motion.div>
  );
}
