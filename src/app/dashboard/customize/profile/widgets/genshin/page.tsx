import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import GenshinClient from "./GenshinClient";

export const metadata: Metadata = {
  title: "Genshin Impact Profile",
  description: "Configure your Genshin Impact profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Genshin Impact Profile"
      description="Configure your Genshin Impact profile widget."
      Client={GenshinClient}
    />
  );
}
