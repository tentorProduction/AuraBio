import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import SoundcloudClient from "./SoundcloudClient";

export const metadata: Metadata = {
  title: "SoundCloud Artist",
  description: "Configure your SoundCloud artist widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="SoundCloud Artist"
      description="Configure your SoundCloud artist widget."
      Client={SoundcloudClient}
    />
  );
}
