"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { removeDevice } from "@/actions/activity";
import LiveActivityWidget from "@/components/profile/widgets/LiveActivityWidget";
import { toast } from "@/components/ui/toast";

interface Device {
  id: number;
  source: "pc" | "web";
  createdAt: string;
}

export default function ActivityClient({ userId, devices }: { userId: number; devices: Device[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const remove = (id: number) =>
    start(async () => {
      const result = await removeDevice(id);
      if (result.ok) router.refresh();
      else toast.error(result.error);
    });

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div>
        <h1 className="text-[20px] font-normal text-white tracking-tight">Live activity</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-white/60">Your page shows the app, game, song or video you have open.</p>
      </div>

      {devices.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-[14px] text-white">No device connected yet</p>
          <p className="mt-1 text-[13px] leading-relaxed text-white/60">Get the Windows app or the browser extension, then press Connect in it.</p>
          <Link href="/download" className="press mt-5 inline-block rounded-xl bg-[#2563eb] px-5 py-2.5 text-[13px] text-white hover:bg-[#1d4ed8]">Get the app</Link>
        </div>
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-[13px] text-white/60">On your page now</h2>
            <LiveActivityWidget userId={String(userId)} />
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-[13px] text-white/60">Connected devices</h2>
            <ul className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
              {devices.map((device) => (
                <li key={device.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="text-[14px] text-white">{device.source === "pc" ? "Windows app" : "Browser extension"}</p>
                    <p className="text-[12px] text-white/50">Connected {device.createdAt}</p>
                  </div>
                  <button type="button" disabled={pending} onClick={() => remove(device.id)} className="press cursor-pointer rounded-lg border border-white/15 px-3.5 py-2 text-[12.5px] text-white/80 hover:bg-white/5 hover:text-white disabled:opacity-50">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <Link href="/download" className="text-[13px] text-[#7dd3fc] hover:text-white">Connect another device</Link>
          </section>
        </>
      )}
    </div>
  );
}
