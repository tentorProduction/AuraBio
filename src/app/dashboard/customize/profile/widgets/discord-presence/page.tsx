import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import DiscordPresenceClient from "./DiscordPresenceClient";

export const metadata: Metadata = {
  title: "Discord Presence",
  description: "Configure your live Discord presence widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Discord Presence"
      description="Live status, activity and profile from your Discord account."
      Client={DiscordPresenceClient}
    />
  );
}
