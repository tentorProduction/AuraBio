import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import RobloxClient from "./RobloxClient";

export const metadata: Metadata = {
  title: "Roblox Player Profile",
  description: "Configure your Roblox player profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Roblox Player Profile"
      description="Configure your Roblox player profile widget."
      Client={RobloxClient}
    />
  );
}
