import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import PinterestProfileClient from "./PinterestProfileClient";

export const metadata: Metadata = {
  title: "Pinterest Profile",
  description: "Configure your Pinterest profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Pinterest Profile"
      description="Profile stats and pin counts from your Pinterest account."
      Client={PinterestProfileClient}
    />
  );
}
