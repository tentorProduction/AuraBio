import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import SteamClient from "./SteamClient";

export const metadata: Metadata = {
  title: "Steam Profile",
  description: "Configure your Steam profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Steam Profile"
      description="Configure your Steam profile widget."
      Client={SteamClient}
    />
  );
}
