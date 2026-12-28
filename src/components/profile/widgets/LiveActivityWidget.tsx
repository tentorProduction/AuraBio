"use client";

import { useEffect, useState } from "react";
import { activityIcon, type Activity } from "@/lib/activity";

const POLL_MS = 20_000;

function elapsed(since: number) {
  const minutes = Math.floor((Date.now() - since) / 60_000);
  if (minutes < 1) return "just started";
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** The app's icon, or its first letter when the icon cannot load. */
function AppIcon({ app, name }: { app: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span aria-hidden className="text-3xl text-white">{name[0].toUpperCase()}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={activityIcon(app)} alt="" width={38} height={38} onError={() => setFailed(true)} className="h-[38px] w-[38px] object-contain" />;
}

/** What the page owner is doing now, sent by the AuraBio app or browser extension. */
export default function LiveActivityWidget({ userId }: { userId: string }) {
  // `undefined` until the first answer. Every poll makes a new object, which also refreshes the time.
  const [activity, setActivity] = useState<Activity | null | undefined>();

  useEffect(() => {
    let stopped = false;
    const load = async () => {
      if (document.hidden) return;
      const answer = await fetch(`/api/activity/${userId}`).then((r) => (r.ok ? r.json() : undefined)).catch(() => undefined);
      if (!stopped) setActivity((now) => (answer ? answer.activity : now ?? null));
    };
    load();
    const timer = setInterval(load, POLL_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [userId]);

  const title = activity?.name || activity?.music;
  const lines = activity ? [activity.detail, activity.name && activity.music ? `♪ ${activity.music}` : null].filter(Boolean) : [];

  return (
    <div className="flex h-[104px] w-full items-center gap-3.5 overflow-hidden rounded-[24px] border border-white/10 bg-[#101010]/80 p-4 backdrop-blur-md box-border" aria-live="polite">
      {title ? (
        <div key={`${title}|${lines.join("|")}`} className="activity-in flex w-full min-w-0 items-center gap-3.5">
          <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#181818]">
            <AppIcon app={activity!.app} name={title} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1 text-left">
            <p className="flex items-center gap-1.5 text-[11px] text-white/60">
              <span aria-hidden className="activity-dot h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              Doing now, {elapsed(activity!.since)}
            </p>
            <p className="truncate text-[14.5px] text-white/95" title={title}>{title}</p>
            {lines.map((line) => (
              <p key={line} className="truncate text-[12px] leading-tight text-white/60" title={line!}>{line}</p>
            ))}
          </div>
        </div>
      ) : (
        <p className="flex w-full items-center justify-center gap-2 text-[12.5px] text-white/50">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-white/30" />
          {activity === undefined ? "Loading activity" : "Away right now"}
        </p>
      )}
    </div>
  );
}
