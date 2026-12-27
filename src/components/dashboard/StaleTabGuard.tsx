"use client";

import { useEffect } from "react";

const revision = () => document.cookie.match(/(?:^|; )settings_rev=(\d+)/)?.[1];

/** Reloads a tab whose settings were saved elsewhere while you were away, so it cannot overwrite them. */
export default function StaleTabGuard() {
  useEffect(() => {
    let left = revision();
    const leave = () => (left = revision());
    const back = () => {
      if (revision() !== left) window.location.reload();
    };
    window.addEventListener("blur", leave);
    window.addEventListener("focus", back);
    return () => {
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", back);
    };
  }, []);
  return null;
}
