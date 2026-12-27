import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import DiscordServerClient from "./DiscordServerClient";

export const metadata: Metadata = {
  title: "Discord Server",
  description: "Configure your live Discord server widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Discord Server"
      description="Live member count, icon and join button for your Discord guild."
      Client={DiscordServerClient}
    />
  );
}
