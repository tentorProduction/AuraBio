import Link from "next/link";
import PlanCards, { FREE_BUTTON, PREMIUM_BUTTON } from "@/components/PlanCards";

export default function PlanShowcase() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-center px-5 py-16 text-center sm:py-24 lg:py-32">
      <h2 className="text-balance text-4xl font-semibold tracking-[-0.03em] text-white md:text-6xl">Start free. Upgrade once.</h2>
      <p className="mb-6 mt-5 max-w-xl text-lg leading-relaxed text-white/90">Pay one time for Premium. There is no monthly bill.</p>
      <PlanCards
        free={<Link href="/register" prefetch={false} className={FREE_BUTTON}>Claim your link</Link>}
        premium={<Link href="/pricing" className={PREMIUM_BUTTON}>See Premium and add-ons</Link>}
      />
    </section>
  );
}
