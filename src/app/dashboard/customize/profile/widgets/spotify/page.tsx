import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import SpotifyClient from "./SpotifyClient";

export const metadata: Metadata = {
  title: "Spotify Profile",
  description: "Configure your Spotify widget for your profile.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Spotify Profile"
      description="Configure your Spotify widget for your profile."
      Client={SpotifyClient}
    />
  );
}
