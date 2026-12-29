"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight, Award, ChevronDown, Code, Gallery, Gear, Home, Layout, Logout, MusicNote, Pulse, ShieldCheck,
  SidebarLeft, Trophy, User, Widget, type IconComponent,
} from "reicon-react";
import NavLink from "@/components/dashboard/NavLink";
import { logout } from "@/actions/logout";
import { MobileSidebar, SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import { useUnsavedChanges } from "@/components/dashboard/UnsavedChangesProvider";

interface SidebarProps {
  username?: string;
  userId?: number;
  isAdmin?: boolean;
  avatarUrl?: string;
  decorationUrl?: string;
  decorationHue?: number;
}

interface SubItem { label: string; href: string }
interface NavItem { label: string; icon: IconComponent; href?: string; subItems?: SubItem[]; matchPrefix?: string }
interface NavGroup { section: string; items: NavItem[] }

const MIN_WIDTH = 200;
const MAX_WIDTH = 260;
const SHUT_WIDTH = 64;

/** One row: the icon never moves, so opening and closing only changes the width around it. */
function Row({ icon: Icon, label, active, children }: { icon: IconComponent; label: string; active?: boolean; children?: ReactNode }) {
  const { open } = useSidebar();
  return (
    <>
      <Icon size={18} weight={active ? "Filled" : "Outline"} className={`shrink-0 transition-colors duration-150 ${active ? "text-[#60a5fa]" : "text-white/45 group-hover:text-white/85"}`} aria-hidden />
      <span className={`truncate transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}>{label}</span>
      {children}
    </>
  );
}

const rowClass = (active: boolean) =>
  `group flex h-10 w-full items-center gap-3 rounded-xl px-[11px] text-[13.5px] transition-colors duration-150 ${
    active ? "bg-white/[0.07] text-white" : "text-white/50 hover:bg-white/[0.04] hover:text-white/90"
  }`;

function SidebarContent({ username, userId, avatarUrl, decorationUrl, decorationHue, navItems, onToggle }: SidebarProps & { navItems: NavGroup[]; onToggle?: () => void }) {
  const { open, setOpen } = useSidebar();
  const pathname = usePathname();
  const unsaved = useUnsavedChanges();
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => ({
    Profile: pathname.startsWith("/dashboard/customize/profile") || pathname === "/dashboard/customize/links",
    "Image Host": pathname.startsWith("/dashboard/image-host"),
  }));
  const inSettings = pathname.startsWith("/dashboard/settings");

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div className="relative flex h-[68px] shrink-0 items-center px-3">
        <NavLink href="/" tabIndex={open ? undefined : -1} className={`flex items-center gap-2 px-[11px] transition-opacity duration-200 hover:opacity-80 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <Image src="/favicon-48.png" alt="" width={48} height={48} className="h-5 w-5 shrink-0" priority />
          <span className="whitespace-nowrap text-lg tracking-tight text-white" style={{ fontFamily: "var(--font-comfortaa)" }}>
            AuraBio<span className="text-[#3b82f6]">.app</span>
          </span>
        </NavLink>
        {onToggle && (
          <button type="button" onClick={onToggle} aria-label={open ? "Close sidebar" : "Open sidebar"} aria-expanded={open}
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl text-white/40 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white">
            <SidebarLeft size={18} aria-hidden />
          </button>
        )}
      </div>

      <nav className="no-scrollbar flex flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-1">
        {navItems.map((group) => (
          <div key={group.section}>
            <p aria-hidden={!open} className={`mb-1 h-5 whitespace-nowrap px-[11px] text-[11px] text-white/30 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}>{group.section}</p>
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                if (!item.subItems) {
                  const active = pathname === item.href;
                  return (
                    <NavLink key={item.label} href={item.href!} aria-current={active ? "page" : undefined} title={open ? undefined : item.label} className={rowClass(active)}>
                      <Row icon={item.icon} label={item.label} active={active} />
                    </NavLink>
                  );
                }
                const active = item.subItems.some((s) => pathname === s.href) || (!!item.matchPrefix && pathname.startsWith(item.matchPrefix));
                const shown = open && !!expanded[item.label];
                return (
                  <div key={item.label}>
                    <button type="button" aria-expanded={shown} title={open ? undefined : item.label}
                      onClick={() => {
                        if (!open) { setOpen(true); setExpanded((e) => ({ ...e, [item.label]: true })); return; }
                        setExpanded((e) => ({ ...e, [item.label]: !e[item.label] }));
                      }}
                      className={`${rowClass(active && !shown)} cursor-pointer`}>
                      <Row icon={item.icon} label={item.label} active={active}>
                        <ChevronDown size={14} aria-hidden className={`ml-auto shrink-0 text-white/35 transition-[transform,opacity] duration-200 ${shown ? "rotate-180" : ""} ${open ? "opacity-100" : "opacity-0"}`} />
                      </Row>
                    </button>
                    {/* Rows to 1fr animates to the real height of the list without measuring it. */}
                    <div className={`grid transition-[grid-template-rows] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${shown ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="min-h-0 overflow-hidden">
                        <div className="flex flex-col gap-0.5 pb-1 pl-[40px] pt-0.5">
                          {item.subItems.map((sub) => {
                            const on = pathname === sub.href || (sub.label === "General" && pathname === "/dashboard/customize/profile");
                            return (
                              <NavLink key={sub.href} href={sub.href} tabIndex={shown ? undefined : -1} aria-current={on ? "page" : undefined}
                                className={`whitespace-nowrap rounded-lg px-3 py-[7px] text-[13px] transition-colors duration-150 ${on ? "bg-white/[0.07] text-white" : "text-white/45 hover:bg-white/[0.04] hover:text-white/90"}`}>
                                {sub.label}
                              </NavLink>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="flex shrink-0 flex-col gap-0.5 px-3 pb-3 pt-2">
        {username && (
          <NavLink href={`/${username}`} target="_blank" rel="noopener noreferrer" title={open ? undefined : "My page"} className={rowClass(false)}>
            <Row icon={ArrowUpRight} label="My page" />
          </NavLink>
        )}
        <NavLink href="/dashboard/settings" aria-current={inSettings ? "page" : undefined} title={open ? undefined : "Settings"} className={rowClass(inSettings)}>
          <Row icon={Gear} label="Settings" active={inSettings} />
        </NavLink>

        <div className="mt-2 flex h-12 items-center gap-3 rounded-xl bg-white/[0.03] px-[6px]">
          <div className="relative h-8 w-8 shrink-0">
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full bg-[#3b82f6]/15 text-xs uppercase text-[#93c5fd]">
              {avatarUrl ? <Image src={avatarUrl} alt="" fill sizes="32px" className="object-cover" /> : (username?.[0] ?? "?")}
            </div>
            {decorationUrl && (
              <div className="pointer-events-none absolute -inset-[3px] z-10">
                <Image src={decorationUrl} alt="" fill sizes="40px" className="object-contain" style={{ filter: `hue-rotate(${decorationHue ?? 0}deg)` }} />
              </div>
            )}
          </div>
          <div className={`min-w-0 flex-1 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}>
            <p className="truncate text-sm text-white/85">{username || "User"}</p>
            <p className="truncate text-[11px] text-white/35">UID {userId ?? "--"}</p>
          </div>
          <button type="button" tabIndex={open ? undefined : -1} title="Sign out" aria-label="Sign out"
            onClick={() => { if (unsaved?.isDirty) { unsaved.block(); return; } logout(); }}
            className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/35 transition-[color,background-color,opacity] duration-150 hover:bg-red-400/10 hover:text-red-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            <Logout size={16} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar(props: SidebarProps) {
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(MAX_WIDTH);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!dragging) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setWidth(Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, e.clientX))));
    };
    const up = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [dragging]);

  const navItems: NavGroup[] = [
    {
      section: "Main",
      items: [
        { label: "Overview", href: "/dashboard", icon: Home },
        { label: "Leaderboard", href: "/dashboard/leaderboard", icon: Trophy },
        { label: "Live activity", href: "/dashboard/activity", icon: Pulse },
      ],
    },
    {
      section: "Customize",
      items: [
        {
          label: "Profile", icon: User, matchPrefix: "/dashboard/customize/profile",
          subItems: [
            { label: "General", href: "/dashboard/customize/profile/general" },
            { label: "Appearance", href: "/dashboard/customize/profile/appearance" },
            { label: "Effects", href: "/dashboard/customize/profile/effects" },
            { label: "Fonts", href: "/dashboard/customize/profile/fonts" },
            { label: "Colors", href: "/dashboard/customize/profile/colors" },
            { label: "Links", href: "/dashboard/customize/links" },
            { label: "Layout", href: "/dashboard/customize/profile/layout" },
            { label: "Section builder", href: "/dashboard/customize/profile/section-builder" },
          ],
        },
        { label: "Music", href: "/dashboard/customize/music", icon: MusicNote },
        { label: "Metadata", href: "/dashboard/customize/metadata", icon: Code },
        { label: "Widgets", href: "/dashboard/customize/profile/widgets", icon: Widget },
        { label: "Badges", href: "/dashboard/customize/badges", icon: Award },
        { label: "Templates", href: "/dashboard/customize/templates", icon: Layout },
        {
          label: "Image Host", icon: Gallery, matchPrefix: "/dashboard/image-host",
          subItems: [
            { label: "Overview", href: "/dashboard/image-host/overview" },
            { label: "Upload", href: "/dashboard/image-host/upload" },
            { label: "Gallery", href: "/dashboard/image-host/gallery" },
          ],
        },
      ],
    },
    ...(props.isAdmin ? [{ section: "Admin", items: [{ label: "Admin panel", href: "/dashboard/admin", icon: ShieldCheck }] }] : []),
  ];

  return (
    <>
      {/* Only the width moves; while dragging it follows the pointer with no delay. */}
      <aside
        className={`relative hidden h-full shrink-0 md:flex ${dragging ? "" : "transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"}`}
        style={{ width: open ? width : SHUT_WIDTH }}
      >
        <SidebarProvider open={open} setOpen={setOpen}>
          <SidebarContent {...props} navItems={navItems} onToggle={() => setOpen((o) => !o)} />
        </SidebarProvider>
        {open && (
          <div role="separator" aria-orientation="vertical" title="Drag to resize"
            onPointerDown={(e) => { e.preventDefault(); setDragging(true); }}
            className="group absolute bottom-0 right-0 top-0 z-50 w-1.5 cursor-col-resize">
            <div className={`absolute right-0 top-1/2 h-10 w-0.5 -translate-y-1/2 rounded-full transition-colors ${dragging ? "bg-white/40" : "bg-transparent group-hover:bg-white/20"}`} />
          </div>
        )}
      </aside>
      <MobileSidebar>
        <SidebarContent {...props} navItems={navItems} />
      </MobileSidebar>
    </>
  );
}
