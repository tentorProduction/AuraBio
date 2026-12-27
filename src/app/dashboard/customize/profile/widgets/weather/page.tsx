import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import WeatherClient from "./WeatherClient";

export const metadata: Metadata = {
  title: "Weather",
  description: "Configure your weather widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Weather"
      description="Configure your weather widget."
      Client={WeatherClient}
    />
  );
}
