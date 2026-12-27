import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import PinterestBoardClient from "./PinterestBoardClient";

export const metadata: Metadata = {
  title: "Pinterest Board",
  description: "Configure your Pinterest board widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="Pinterest Board"
      description="Board cover and pin details from your Pinterest board."
      Client={PinterestBoardClient}
    />
  );
}
