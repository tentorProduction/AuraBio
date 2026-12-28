"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function claimError(value: string): string {
  if (!value) return "Type a username first.";
  if (value.length < 2 || value.length > 32) return "Use 2 to 32 characters.";
  if (!/^[a-z0-9_.]+$/.test(value)) return "Use only letters, numbers, underscores and dots.";
  return "";
}

export default function ClaimBar({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (next: string) => void;
  id: string;
}) {
  const [error, setError] = useState("");
  const router = useRouter();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = value.trim().toLowerCase();
    const problem = claimError(clean);
    setError(problem);
    if (!problem) router.push(`/register?username=${encodeURIComponent(clean)}`);
  };

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-lg">
      <div className="claim-bar flex items-center gap-2 rounded-2xl p-1.5">
        <label htmlFor={id} className="pl-3 sm:pl-4 shrink-0 text-[0.9375rem] text-[#475569] cursor-text">
          aurabio.app/
        </label>
        <input
          id={id}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={32}
          placeholder="yourname"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (error) setError("");
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="-ml-2 min-w-0 flex-1 bg-transparent py-3 text-[1rem] font-medium text-[#0b1437] outline-none placeholder:font-normal placeholder:text-[#64748b]"
        />
        <button type="submit" className="press shrink-0 rounded-xl bg-[#1d4ed8] px-5 sm:px-7 py-3 text-[0.9375rem] font-medium text-white hover:bg-[#1e40af] cursor-pointer">
          Claim
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 inline-block rounded-lg bg-[#450a0a]/90 px-3 py-1 text-[0.8125rem] text-[#fecaca]">
          {error}
        </p>
      )}
    </form>
  );
}
