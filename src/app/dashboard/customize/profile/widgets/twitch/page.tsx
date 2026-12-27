import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import TwitchClient from "./TwitchClient";

export const metadata: Metadata = {
  title: "Twitch Channel Profile",
  description: "Configure your Twitch channel profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Twitch Channel Profile"
      description="Configure your Twitch channel profile widget."
      Client={TwitchClient}
    />
  );
}
