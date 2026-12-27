import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import TikTokClient from "./TikTokClient";

export const metadata: Metadata = {
  title: "TikTok Profile",
  description: "Configure your TikTok profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="TikTok Profile"
      description="Configure your TikTok profile widget."
      Client={TikTokClient}
    />
  );
}
