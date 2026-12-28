"use client";

import { useEffect, useRef } from "react";
import { PFPS, pfpUrl } from "@/lib/pfps";

/** Lets people choose a ready-made profile picture. */
export default function PfpPicker({ open, value, onClose, onPick }: { open: boolean; value: string; onClose: () => void; onPick: (url: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="pfp-title"
      className="pfp-dialog m-auto max-h-[88dvh] w-[min(46rem,94vw)] overflow-y-auto rounded-3xl border border-white/10 bg-[#0c0c0c] p-0 text-white backdrop:bg-black/75"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="pfp-title" className="text-xl font-semibold tracking-tight">Pick a picture</h2>
            <p className="mt-1 text-sm text-white/65">All free. Tap one, then save your page.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/8 hover:bg-white/15">
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
        {open && PFPS.map((group) => (
          <section key={group.title} className="mt-6">
            <h3 className="mb-3 text-sm font-medium text-white/80">{group.title}</h3>
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
              {group.ids.map((id) => {
                const url = pfpUrl(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={id.replace("-", " ")}
                    aria-pressed={value === url}
                    onClick={() => { onPick(url); onClose(); }}
                    className={`press aspect-square cursor-pointer overflow-hidden rounded-2xl outline-offset-2 hover:outline-2 hover:outline-white/60 focus-visible:outline-2 focus-visible:outline-white ${value === url ? "outline-2 outline-[#3b82f6]" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" width={160} height={160} className="h-full w-full object-cover" />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </dialog>
  );
}
