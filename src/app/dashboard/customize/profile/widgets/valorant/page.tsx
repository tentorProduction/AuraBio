import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import ValorantClient from "./ValorantClient";

export const metadata: Metadata = {
  title: "Valorant Profile",
  description: "Configure your Valorant profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Valorant Profile"
      description="Configure your Valorant profile widget."
      Client={ValorantClient}
    />
  );
}
