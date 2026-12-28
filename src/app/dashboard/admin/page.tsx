import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { count, desc, sql } from "drizzle-orm";
import { getAdmin } from "@/lib/auth/admin";
import { db, schema } from "@/lib/db";
import { redis } from "@/lib/redis";
import { DONATOR_PLAN_TAG, IMAGE_HOST_PLAN_TAG, PREMIUM_PLAN_TAG, VERIFIED_PLAN_TAG } from "@/lib/payments/plans";
import PlanSwitch from "./PlanSwitch";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const PAGE = 25;
const number = new Intl.NumberFormat("en-US");

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ q?: string | string[]; page?: string }> }) {
  if (!(await getAdmin())) notFound();
  const params = await searchParams;
  const q = (Array.isArray(params.q) ? params.q[0] : params.q ?? "").trim().toLowerCase().slice(0, 100);
  const page = Math.min(10_000, Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1));

  const u = schema.users;
  const match = q ? sql`instr(lower(${u.username}), ${q}) > 0 or instr(lower(coalesce(${u.email}, '')), ${q}) > 0` : undefined;
  const [[totals], [devices], [shared], [found], members, [visitors, today]] = await Promise.all([
    db.select({
      members: count(),
      fresh: sql<number>`coalesce(sum(${u.createdAt} > unixepoch() - 604800), 0)`,
      premium: sql<number>`coalesce(sum(${u.isPremium}), 0)`,
      views: sql<number>`coalesce(sum(${u.views}), 0)`,
    }).from(u),
    db.select({ n: count() }).from(schema.activityDevices),
    db.select({ n: count() }).from(schema.templates),
    db.select({ n: count() }).from(u).where(match),
    db.select({
      id: u.id, username: u.username, email: u.email, role: u.role, views: u.views, createdAt: u.createdAt,
      premium: u.isPremium, verified: u.hasVerified, donator: u.hasDonator, imageHost: u.hasImageHost,
    }).from(u).where(match).orderBy(desc(u.id)).limit(PAGE).offset((page - 1) * PAGE),
    redis.mget("site_visitors", `site_visitors:${new Date().toISOString().slice(0, 10)}`),
  ]);
  const pages = Math.max(1, Math.ceil(found.n / PAGE));
  const link = (to: number) => `/dashboard/admin?${new URLSearchParams({ ...(q && { q }), page: String(to) })}`;
  const stats = [["Site visitors", Number(visitors ?? 0)], ["New visitors today", Number(today ?? 0)], ["Members", totals.members], ["New in 7 days", totals.fresh], ["Premium", totals.premium], ["Page views", totals.views], ["Connected devices", devices.n], ["Saved templates", shared.n]] as const;

  return (
    <div className="flex flex-col gap-8 pb-6 text-white">
      <div>
        <h1 className="text-[22px] tracking-tight">Admin</h1>
        <p className="mt-1 text-sm text-white/60">Only you can open this page. It shows members&apos; email addresses, so keep it off shared screens.</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-white/8 py-6 sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[13px] text-white/60">{label}</dt>
            <dd className="mt-1 text-2xl tabular-nums tracking-tight">{number.format(value)}</dd>
          </div>
        ))}
      </dl>

      <form className="flex flex-wrap gap-2.5" role="search">
        <input name="q" type="search" defaultValue={q} aria-label="Search members" placeholder="Name or email" className="h-11 min-w-0 flex-1 basis-56 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-[15px] placeholder:text-white/50 focus:border-[#3b82f6] focus:outline-none" />
        <button className="h-11 cursor-pointer rounded-xl bg-[#2563eb] px-6 text-sm hover:bg-[#1d4ed8]">Search</button>
      </form>

      {members.length === 0 ? <p className="text-[15px] text-white/70">{q ? `Nobody matches "${q}".` : "Nothing on this page."}</p> : (
        <ul className="divide-y divide-white/8 rounded-2xl border border-white/8">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 sm:px-5">
              <div className="min-w-0 flex-1 basis-60">
                <p className="flex items-baseline gap-2 text-[15px]">
                  <Link href={`/${m.username}`} target="_blank" className="truncate hover:underline">{m.username}</Link>
                  {m.role === "admin" && <span className="text-[13px] text-[#7dbcff]">Admin</span>}
                </p>
                <p className="mt-0.5 truncate text-[13px] text-white/60">{m.email ?? "No email"}</p>
                <p className="mt-0.5 text-[13px] tabular-nums text-white/60">Joined {m.createdAt.toISOString().slice(0, 10)}, {number.format(m.views)} {m.views === 1 ? "view" : "views"}</p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {([["Premium", PREMIUM_PLAN_TAG, m.premium], ["Verified", VERIFIED_PLAN_TAG, m.verified], ["Donator", DONATOR_PLAN_TAG, m.donator], ["Image Host", IMAGE_HOST_PLAN_TAG, m.imageHost]] as const).map(([label, tag, on]) => (
                  <PlanSwitch key={tag} userId={m.id} username={m.username} label={label} tag={tag} on={on} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Member pages" className="flex items-center justify-between text-sm">
          {page > 1 ? <Link href={link(page - 1)} className="py-2 hover:underline">Newer</Link> : <span />}
          <span className="tabular-nums text-white/60">Page {page} of {pages}</span>
          {page < pages ? <Link href={link(page + 1)} className="py-2 hover:underline">Older</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
