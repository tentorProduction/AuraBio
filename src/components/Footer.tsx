"use client";

import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

const COLS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "General",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Login", href: "/signin" },
      { label: "Sign Up", href: "/register" },
      { label: "Pricing", href: "/pricing" },
      { label: "Leaderboard", href: "/leaderboard" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Templates", href: "/templates" },
      { label: "Link in bio guide", href: "/link-in-bio" },
      { label: "Link in bio for gamers", href: "/link-in-bio-for-gamers" },
      { label: "Linktree alternative", href: "/linktree-alternative" },
      { label: "guns.lol alternative", href: "/guns-lol-alternative" },
      { label: "FAQ", href: "/#faq" },
      { label: "Download", href: "/download" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Contact",
    links: [
      ...(SITE_CONFIG.links.discord ? [{ label: "Discord Server", href: SITE_CONFIG.links.discord}] : []),
      { label: "Support Email", href: "mailto:support@aurabio.app" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Copyright Policy", href: "/copyright" },
      { label: "Refund Policy", href: "/refund" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-black px-5 py-10 text-white sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 md:flex-row">
        <div className="flex flex-col justify-between gap-3">
          <p className="max-w-[16rem] text-balance text-2xl font-semibold leading-tight tracking-tight">One link for everything you are.</p>
          <p className="hidden text-[0.8125rem] text-white/60 md:block">© 2026 AuraBio</p>
        </div>
        <nav className="grid grid-cols-2 gap-x-10 gap-y-7 sm:flex sm:gap-12" aria-label="Footer">
          {COLS.map((col) => (
            <div key={col.title}>
              <p className="mb-2 text-sm font-medium">{col.title}</p>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} {...(l.href.startsWith("http") && { target: "_blank", rel: "noreferrer" })} className="inline-block py-1 text-sm text-white/65 transition-colors hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="text-[0.8125rem] text-white/60 md:hidden">© 2026 AuraBio</p>
      </div>
    </footer>
  );
}
