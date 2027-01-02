"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PlanCards, { FREE_BUTTON, PREMIUM_BUTTON, Tick } from "@/components/PlanCards";
import BrightBackground from "@/components/home/BrightBackground";
import { useSiteStatus } from "@/components/SiteStatusProvider";
import TopFade from "@/components/ui/top-fade";
import { ADD_ONS, FREE_FEATURES, PLAN_LIMITS, PREMIUM_FEATURES, currenciesFor, onSale, type Feature } from "@/lib/plan-features";
import { ALIAS_TOKEN_PLAN_TAG, BADGE_TOKEN_PLAN_TAG, DOMAIN_TOKEN_PLAN_TAG, DONATOR_PLAN_TAG, IMAGE_HOST_PLAN_TAG, PREMIUM_PLAN_TAG, VERIFIED_PLAN_TAG, type Currency, type PlanTag } from "@/lib/payments/plans";


const ADD_ON_BUTTON = "press mt-5 block rounded-full bg-white py-2.5 text-center text-[0.9375rem] font-semibold text-[#0b1437] hover:bg-[#dbeafe]";

const Named = ({ children }: { children: ReactNode }) => <span className="flex items-center gap-3">Sam{children}</span>;

/** Each add-on, shown the way it looks once you have it. */
const PICTURES: Record<string, ReactNode> = {
  [VERIFIED_PLAN_TAG]: <Named><svg width="34" height="34" viewBox="0 0 24 24"><path fill="#fff" d="m12 1.5 2.7 2 3.3-.2 1 3.2 2.7 1.9-1.1 3.1 1.1 3.1-2.7 1.9-1 3.2-3.3-.2-2.7 2-2.7-2-3.3.2-1-3.2-2.7-1.9 1.1-3.1-1.1-3.1 2.7-1.9 1-3.2 3.3.2z" /><path d="m8 11.7 2.8 2.8 5.2-5.5" fill="none" stroke="#1d4ed8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></Named>,
  [DONATOR_PLAN_TAG]: <Named><svg width="34" height="34" viewBox="0 0 24 24" fill="#ff8fb3"><path d="M12 21S3 15 3 8.8A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 9 2.3C21 15 12 21 12 21z" /></svg></Named>,
  [BADGE_TOKEN_PLAN_TAG]: <Named><Image src="/pfp/dragon.webp" alt="" width={40} height={40} className="rounded-xl" /></Named>,
  [ALIAS_TOKEN_PLAN_TAG]: <span className="text-right text-2xl leading-snug">aurabio.app/sam<br /><span className="text-white/75">/sammy</span></span>,
  [DOMAIN_TOKEN_PLAN_TAG]: <span className="text-2xl">yourname.com</span>,
  [IMAGE_HOST_PLAN_TAG]: <><Image src="/showcase/lake.webp" alt="" fill sizes="24rem" className="object-cover object-[50%_25%]" /><span className="absolute bottom-3 left-3 rounded-full bg-[#0b1437]/85 px-3.5 py-1.5 text-sm">lake.jpg</span></>,
};

export default function PricingClient({ isAuthenticated, owned }: { isAuthenticated: boolean; owned: PlanTag[] }) {
  const status = useSiteStatus();
  const [currency, setCurrency] = useState<Currency>("USD");
  const link = (href: string) => (isAuthenticated ? href : "/register");

  const rows: (Feature & { free: string | boolean; premium: string | boolean })[] = [
    ...PLAN_LIMITS.map(({ label, ...row }) => ({ text: label, ...row })),
    ...PREMIUM_FEATURES.map((f) => ({ ...f, free: false, premium: true })),
    ...FREE_FEATURES.map((f) => ({ ...f, free: true, premium: true })),
  ];
  const cell = (value: string | boolean) =>
    typeof value === "string" ? value
    : value ? <><Tick className="mx-auto" /><span className="sr-only">Included</span></>
    : <><span aria-hidden className="text-white/45">–</span><span className="sr-only">Not included</span></>;

  return (
    <main className="home-bright relative min-h-screen overflow-x-clip">
      <BrightBackground />
      <Navbar isAuthenticated={isAuthenticated} />
      <TopFade />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-32 sm:pt-36">
        <h1 className="text-balance text-center text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-none tracking-[-0.035em] text-white">Pay once. Keep it.</h1>
        <p className="mx-auto mt-5 max-w-md text-balance text-center text-lg leading-relaxed text-white/90">
          {status.payments.length ? "Start free. Upgrade only if you want more room." : "The free plan is open now. Paid plans are not available in your region yet."}
        </p>

        <div role="group" aria-label="Currency" className="mx-auto mb-6 mt-7 flex w-fit gap-1 rounded-full bg-[#0b1437]/70 p-1">
          {currenciesFor(status).map((c) => (
            <button key={c} type="button" aria-pressed={currency === c} onClick={() => setCurrency(c)} className={`press cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium ${currency === c ? "bg-white text-[#0b1437]" : "text-white hover:bg-white/10"}`}>{c}</button>
          ))}
        </div>

        <h2 className="sr-only">Free and Premium</h2>
        <PlanCards
          currency={currency}
          free={<Link href={link("/dashboard")} className={FREE_BUTTON}>{isAuthenticated ? "Go to dashboard" : "Claim your link"}</Link>}
          premium={
            owned.includes(PREMIUM_PLAN_TAG) ? <button type="button" disabled className={PREMIUM_BUTTON}>You have Premium</button>
            : onSale(status, PREMIUM_PLAN_TAG) ? <Link href={link("/checkout")} className={PREMIUM_BUTTON}>Get Premium</Link>
            : <button type="button" disabled className={PREMIUM_BUTTON}>Not available in your region</button>
          }
        />

        <details className="group mt-6 rounded-[2rem] border-2 border-white/25 bg-[#0d1b4f] text-white">
          <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-5 text-lg font-semibold sm:px-8 [&::-webkit-details-marker]:hidden">
            Compare every feature
            <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
          </summary>
          <div className="px-6 pb-3 sm:px-8">
          <table className="w-full text-[0.9375rem]">
            <thead>
              <tr className="text-left">
                <th scope="col" className="py-4 font-medium"><span className="sr-only">Feature</span></th>
                <th scope="col" className="w-20 py-4 text-center font-medium sm:w-32">Free</th>
                <th scope="col" className="w-20 py-4 text-center font-medium sm:w-32">Premium</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.text} className="border-t border-white/10">
                  <th scope="row" className="py-3 pr-3 text-left font-normal leading-snug text-[#dbe4fb]">
                    {row.text}
                    {row.needs && !status[row.needs] && <span className="block text-[0.8125rem] text-[#9aa9d2]">Coming soon</span>}
                  </th>
                  <td className="py-3 text-center tabular-nums text-[#dbe4fb]">{cell(row.free)}</td>
                  <td className="py-3 text-center font-medium tabular-nums">{cell(row.premium)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </details>

        <h2 className="mt-24 text-balance text-center text-4xl font-semibold tracking-[-0.03em] text-white md:text-6xl">Add a little extra.</h2>
        <p className="mx-auto mb-10 mt-4 max-w-md text-balance text-center text-lg text-white/90">Each one is paid once. None of them needs Premium.</p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADD_ONS.map(({ plan, title, href, features }) => {
            const price = plan.prices[currency];
            return (
              <li key={plan.tag} className="flex flex-col overflow-hidden rounded-[1.75rem] border-2 border-white/25 bg-[#0d1b4f] text-white">
                <div aria-hidden className="relative flex h-36 items-center justify-center bg-linear-160 from-[#2f6bff] to-[#1534a4] text-3xl font-semibold tracking-tight">{PICTURES[plan.tag]}</div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-baseline justify-between gap-3 text-xl font-semibold"><h3>{title}</h3><p className="tabular-nums">{price.symbol}{price.display}</p></div>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/90">{features.join(". ")}.</p>
                  {owned.includes(plan.tag) ? <Link href={plan.badgeId === "image-host" ? "/dashboard/image-host/overview" : "/dashboard/customize/badges"} className={ADD_ON_BUTTON}>Open</Link>
                  : onSale(status, plan.tag) ? <Link href={link(href)} className={ADD_ON_BUTTON}>Buy</Link>
                  : <p className="mt-4 text-sm text-white/90">Not available in your region</p>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-center text-[0.9375rem] text-white/90">Purchases are final, except for billing mistakes. Read the <Link href="/refund" className="text-white underline underline-offset-4">refund policy</Link>.</p>
      </div>

      <Footer />
    </main>
  );
}
