import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth/session";
import { getUserById } from "@/lib/features/users/db";
import ConnectClient from "./ConnectClient";

export const metadata: Metadata = {
  title: "Connect a device",
  robots: { index: false },
};

/** The app and the extension open this page. The address holds only the hash of their key. */
export default async function ConnectPage({ searchParams }: { searchParams: Promise<{ device?: string; source?: string }> }) {
  const { device = "", source = "" } = await searchParams;
  const valid = /^[0-9a-f]{64}$/.test(device) && (source === "pc" || source === "web");
  if (!valid) redirect("/download");

  const userId = await getSessionUserId();
  if (!userId) redirect(`/signin?next=${encodeURIComponent(`/connect?device=${device}&source=${source}`)}`);
  const user = await getUserById(userId);
  if (!user) redirect("/signin");

  return <ConnectClient device={device} source={source} username={user.username} />;
}
