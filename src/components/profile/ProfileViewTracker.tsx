"use client";

import { useEffect } from "react";

async function send(profileId: number) {
  let fingerprint: string | undefined;
  try {
    const { default: fpPromise } = await import("@fingerprintjs/fingerprintjs");
    fingerprint = (await (await fpPromise.load()).get()).visitorId;
  } catch (err) {
    console.error("[views] Fingerprint failed:", err);
  }

  try {
    await fetch("/api/track-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, fingerprint }),
      keepalive: true,
    });
  } catch (err) {
    console.error("[views] Client tracking failed:", err);
  }
}

export default function ProfileViewTracker({ profileId }: { profileId: number }) {
  useEffect(() => {
    void send(profileId);
  }, [profileId]);

  return null;
}
