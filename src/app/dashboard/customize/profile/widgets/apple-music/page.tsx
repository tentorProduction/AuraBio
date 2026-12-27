import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import AppleMusicClient from "./AppleMusicClient";

export const metadata: Metadata = {
  title: "Apple Music",
  description: "Configure your Apple Music widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Apple Music"
      description="Configure your Apple Music widget."
      Client={AppleMusicClient}
    />
  );
}
