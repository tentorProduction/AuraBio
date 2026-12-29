import type { ReactNode } from "react";
import Image from "next/image";
import { FREE_FEATURES, PREMIUM_FEATURES, type Feature } from "@/lib/plan-features";
import { PREMIUM_PLAN, type Currency } from "@/lib/payments/plans";

const BUTTON = "press block w-full rounded-full py-3.5 text-center text-base font-semibold cursor-pointer disabled:cursor-default";
export const FREE_BUTTON = `${BUTTON} bg-white text-[#0b1437] hover:bg-[#dbeafe]`;
export const PREMIUM_BUTTON = `${BUTTON} bg-white text-[#0b1437] hover:bg-[#dbeafe] disabled:bg-[#0b1437]/60 disabled:text-white`;

/** Free and Premium side by side. Used on the home page, the pricing page and in the dashboard, where `pictures` is off. */
export default function PlanCards({ currency = "USD", free, premium, pictures = true }: { currency?: Currency; free: ReactNode; premium: ReactNode; pictures?: boolean }) {
  const price = PREMIUM_PLAN[currency];
  return (
    <div className={`grid w-full gap-x-6 text-left md:grid-cols-[1fr_1.3fr] ${pictures ? "gap-y-24 pt-20" : "gap-y-6"}`}>
      <Card name="Free" price={`${price.symbol}0`} per="no card needed" action={free} features={["3 widgets and 1 background", ...works(FREE_FEATURES)]} className="border-white/25 bg-[#0d1b4f]"
        pages={pictures && <div className="left-[24%] !w-[52%]"><div className="hero-card"><PlainPage /></div></div>} />
      <Card name="Premium" price={`${price.symbol}${price.display}`} per="paid once" action={premium} title="Everything in Free, and" wide features={["10 widgets and 5 backgrounds", ...works(PREMIUM_FEATURES)]} className="border-[#7dbcff] bg-linear-160 from-[#2f6bff] to-[#1534a4] shadow-[0_30px_90px_-20px_rgb(56_140_255/0.65)]"
        pages={pictures && ["kai", "vex", "nova"].map((page, i) => (
          <div key={page} style={{ left: `${6 + i * 22}%`, top: `${1.6 + i * 0.9}rem` }}><div className="hero-card"><Image src={`/showcase/card-${page}.webp`} alt="" width={720} height={1170} unoptimized /></div></div>
        ))} />
    </div>
  );
}

const works = (features: Feature[]) => features.filter((f) => !f.needs).map((f) => f.text);

/** What a page looks like without effects. */
const PlainPage = () => (
  <div className="flex aspect-[720/1170] flex-col items-center gap-2 bg-[#16255f] px-5 pt-9 text-center text-white">
    <Image src="/pfp/fox.webp" alt="" width={56} height={56} className="!w-14 rounded-full" />
    <p className="text-lg font-semibold">Sam</p>
    {["My games", "My channel", "Say hello"].map((label) => <p key={label} className="w-full rounded-lg bg-white/12 py-2 text-sm">{label}</p>)}
  </div>
);

function Card({ name, price, per, action, title, features, className, pages, wide }: {
  name: string; price: string; per: string; action: ReactNode; title?: string; features: string[]; className: string; pages: ReactNode; wide?: boolean;
}) {
  return (
    <div className={`flex flex-col rounded-[2rem] border-2 px-6 pb-8 text-white sm:px-8 ${className}`}>
      {pages && <div aria-hidden className="plan-pages">{pages}</div>}
      <div className={`flex flex-wrap items-end justify-between gap-x-4 ${pages ? "" : "pt-7"}`}>
        <h3 className="text-3xl font-semibold tracking-tight">{name}</h3>
        <p className="flex items-baseline gap-2">
          <span className="text-5xl font-semibold tabular-nums tracking-[-0.03em]">{price}</span>
          <span className="text-[0.9375rem] text-white/90">{per}</span>
        </p>
      </div>
      <div className="mb-7 mt-6">{action}</div>
      {title && <p className="mb-3.5 text-[0.9375rem] font-semibold">{title}</p>}
      <ul className={`grid gap-x-6 gap-y-3 ${wide ? "lg:grid-cols-2" : ""}`}>
        {features.map((text) => (
          <li key={text} className="flex items-start gap-2.5 text-[0.9375rem] leading-snug"><Tick className="mt-0.5 shrink-0" />{text}</li>
        ))}
      </ul>
    </div>
  );
}

export function Tick({ className = "" }: { className?: string }) {
  return <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className={`text-[#bfe0ff] ${className}`}><path d="M20 6 9 17l-5-5" /></svg>;
}
