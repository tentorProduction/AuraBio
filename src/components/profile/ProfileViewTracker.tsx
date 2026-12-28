"use client";

import { useEffect } from "react";

// One at a time: the first answer sets the cookie that the next one is recognised by.
let queue: Promise<unknown> = Promise.resolve();

async function send(profileId?: number) {
  let fingerprint: string | undefined;
  try {
    const { default: fpPromise } = await import("@fingerprintjs/fingerprintjs");
    fingerprint = (await (await fpPromise.load()).get()).visitorId;
  } catch (err) {
    console.error("[views] Fingerprint failed:", err);
  }

  try {
    return await fetch("/api/track-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, fingerprint }),
      keepalive: true,
    });
  } catch (err) {
    console.error("[views] Client tracking failed:", err);
  }
}

const COUNTED = "aurabio_counted";

/** Counts a visitor on a profile or, without one, on the site. Signing in makes no difference. */
export default function ProfileViewTracker({ profileId }: { profileId?: number }) {
  useEffect(() => {
    queue = queue.then(async () => {
      try {
        if (!profileId && localStorage.getItem(COUNTED)) return;
      } catch { /* storage is blocked: the server still knows */ }
      const answer = await send(profileId);
      try {
        if (answer?.ok) localStorage.setItem(COUNTED, "1");
      } catch { /* as above */ }
    });
  }, [profileId]);

  return null;
}
