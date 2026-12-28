"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/** A dashboard link that loads its page when pointed at. Loading every menu page at once made each save slow. */
export default function NavLink({ href, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  return <Link href={href} prefetch={false} onPointerEnter={rest.target ? undefined : () => router.prefetch(href)} {...rest} />;
}
