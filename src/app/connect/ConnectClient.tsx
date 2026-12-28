"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { connectDevice } from "@/actions/activity";
import { matchCode } from "@/lib/activity";

export default function ConnectClient({ device, source, username }: { device: string; source: string; username: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const what = source === "pc" ? "Windows app" : "browser extension";

  const connect = () =>
    start(async () => {
      const result = await connectDevice(device, source);
      if (!result.ok) return setError(result.error);
      setDone(true);
      // The extension notices the new title and checks at once.
      document.title = "Connected";
    });

  return (
    <main className="relative z-10 flex min-h-[100svh] items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#0b1437]/85 p-7 text-center text-white backdrop-blur-xl">
        {done ? (
          <div className="activity-in" role="status">
            <h1 className="text-2xl font-semibold">Connected</h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Go back to the {what}. Your page starts to show what you do in a few seconds.
            </p>
            <Link href="/dashboard/activity" className="press mt-6 block rounded-xl bg-[#2563eb] py-3 text-sm hover:bg-[#1d4ed8]">See it in your dashboard</Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-balance">Connect the {what}?</h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80">Check that it shows this same code:</p>
            <p className="mt-3 text-3xl font-semibold tracking-[0.12em] tabular-nums">{matchCode(device)}</p>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              It will show your open app, song or video on your public page <span className="block break-all py-1 text-white">aurabio.app/{username}</span> Anyone can see it.
            </p>
            {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
            <button type="button" onClick={connect} disabled={pending} className="press mt-6 w-full cursor-pointer rounded-xl bg-[#2563eb] py-3 text-sm hover:bg-[#1d4ed8] disabled:opacity-60">
              {pending ? "Connecting" : "Yes, connect"}
            </button>
            <Link href="/dashboard" className="mt-2 block py-2 text-sm text-white/70 hover:text-white">Codes differ? Cancel</Link>
          </>
        )}
      </div>
    </main>
  );
}
