"use client";

import { createContext, useContext } from "react";
import type { SiteStatus } from "@/lib/plan-features";

const Context = createContext<SiteStatus>({ payments: [], razorpay: false, dodo: false, uploads: false, imageHost: false, domains: false, widgetsOff: [] });

export const useSiteStatus = () => useContext(Context);

export default function SiteStatusProvider({ status, children }: { status: SiteStatus; children: React.ReactNode }) {
  return <Context.Provider value={status}>{children}</Context.Provider>;
}
