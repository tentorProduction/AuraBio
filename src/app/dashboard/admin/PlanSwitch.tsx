"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setMemberPlan } from "@/actions/admin";

export default function PlanSwitch({ userId, username, label, tag, on }: { userId: number; username: string; label: string; tag: string; on: boolean }) {
  const [pending, start] = useTransition();
  const [shown, show] = useOptimistic(on);
  const [error, setError] = useState("");

  const toggle = () =>
    start(async () => {
      show(!on);
      const result = await setMemberPlan(userId, tag, !on).catch(() => ({ ok: false, error: "No connection. Please try again." }));
      setError(result.ok ? "" : result.error ?? "");
    });

  return (
    <div>
      <button type="button" role="switch" aria-checked={shown} aria-label={`${label} for ${username}`} disabled={pending} onClick={toggle} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-white/85 disabled:cursor-default">
        <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${shown ? "bg-[#3b82f6]" : "bg-white/20"}`}><span className={`h-4 w-4 rounded-full bg-white transition-transform ${shown ? "translate-x-4" : ""}`} /></span>
        {label}
      </button>
      {error && <p role="alert" className="text-[13px] text-red-300">{error}</p>}
    </div>
  );
}
