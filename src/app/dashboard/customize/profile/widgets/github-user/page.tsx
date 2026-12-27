import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import GitHubUserClient from "./GitHubUserClient";

export const metadata: Metadata = {
  title: "GitHub User",
  description: "Configure your GitHub user profile widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="GitHub User"
      description="Profile stats and repositories from your GitHub account."
      Client={GitHubUserClient}
    />
  );
}
