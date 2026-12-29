"use client";

import { usePathname } from "next/navigation";
import LazySharedBackground from "./LazySharedBackground";

export default function ConditionalBackground() {
  const pathname = usePathname();

  if (
    pathname === "/" || // home draws its own Aurora
    (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && (pathname === "/signin" || pathname === "/register")) ||
    pathname === "/pricing" ||
    pathname === "/leaderboard" || // draws the home background
    pathname === "/download" ||
    pathname === "/changelog" ||
    pathname === "/terms" ||
    pathname === "/privacy" ||
    pathname === "/copyright" ||
    pathname === "/refund" ||
    pathname === "/templates" ||
    pathname.startsWith("/link-in-bio") ||
    pathname === "/linktree-alternative" ||
    pathname === "/guns-lol-alternative" ||
    pathname === "/about"
  )
    return null;

  return <LazySharedBackground />;
}
