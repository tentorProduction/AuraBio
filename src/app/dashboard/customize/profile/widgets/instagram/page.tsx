import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import InstagramClient from "./InstagramClient";

export const metadata: Metadata = {
  title: "Instagram Profile",
  description: "Configure your Instagram profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Instagram Profile"
      description="Configure your Instagram profile widget."
      Client={InstagramClient}
    />
  );
}
