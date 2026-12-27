import type { ComponentType } from "react";
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "@/components/ui/breadcrumb";
import { getSessionUserId } from "@/lib/auth/session";
import { getUserById } from "@/lib/features/users/db";

type User = Awaited<ReturnType<typeof getUserById>> | null;

const CRUMBS = [
  ["/dashboard/customize/profile/general", "Profile"],
  ["/dashboard/customize/profile/widgets", "Widgets"],
];

export default async function WidgetPage({ title, description, Client }: { title: string; description: string; Client: ComponentType<{ user: User }> }) {
  const userId = await getSessionUserId();
  const user = userId ? await getUserById(userId) : null;
  const link = "text-white/40 hover:text-white tracking-tight";

  return (
    <div className="flex flex-col gap-8 h-full">
      <div className="border-b border-white/4 pb-5 -mx-4 px-4 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <Breadcrumb>
          <BreadcrumbList className="text-[13px] gap-2">
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link href="/dashboard" className={link}>Dashboard</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-white/10" />
            <BreadcrumbItem><BreadcrumbEllipsis className="text-white/40" /></BreadcrumbItem>
            {CRUMBS.map(([href, label]) => (
              <span key={href} className="contents">
                <BreadcrumbSeparator className="text-white/10" />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild><Link href={href} className={link}>{label}</Link></BreadcrumbLink>
                </BreadcrumbItem>
              </span>
            ))}
            <BreadcrumbSeparator className="text-white/10" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[#3b82f6] font-normal tracking-tight">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex flex-col gap-1 pb-2 w-full pt-2">
        <h1 className="text-[20px] font-normal text-white tracking-tight">{title}</h1>
        <p className="text-white/40 text-[13px] mt-0.5">{description}</p>
      </div>

      <Client user={user} />
    </div>
  );
}
