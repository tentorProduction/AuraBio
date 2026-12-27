import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import TelegramClient from "./TelegramClient";

export const metadata: Metadata = {
  title: "Telegram User Profile",
  description: "Configure your Telegram user profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Telegram User Profile"
      description="Configure your Telegram user profile widget."
      Client={TelegramClient}
    />
  );
}
