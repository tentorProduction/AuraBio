import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import YouTubeClient from "./YouTubeClient";

export const metadata: Metadata = {
  title: "YouTube Profile",
  description: "Configure your YouTube widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="YouTube Profile"
      description="Configure your YouTube widget."
      Client={YouTubeClient}
    />
  );
}
