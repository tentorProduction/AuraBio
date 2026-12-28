import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getSessionUserId } from "@/lib/auth/session";
import { db, schema } from "@/lib/db";
import ActivityClient from "./ActivityClient";

export const metadata: Metadata = {
  title: "Live activity",
  description: "Show what you are doing right now on your page.",
};

export default async function ActivityPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/signin");
  const d = schema.activityDevices;
  const devices = await db.select({ id: d.id, source: d.source, createdAt: d.createdAt }).from(d).where(eq(d.userId, userId)).orderBy(desc(d.id));

  return (
    <div className="flex flex-col gap-8 h-full">
      <div className="border-b border-white/4 pb-5 -mx-4 px-4 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <Breadcrumb>
          <BreadcrumbList className="text-[13px] gap-2">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/dashboard" className="text-white/40 hover:text-white tracking-tight">Dashboard</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-white/10" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#3b82f6] font-normal tracking-tight">Live activity</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <ActivityClient userId={userId} devices={devices.map((row) => ({ ...row, createdAt: row.createdAt.toISOString().slice(0, 10) }))} />
    </div>
  );
}
