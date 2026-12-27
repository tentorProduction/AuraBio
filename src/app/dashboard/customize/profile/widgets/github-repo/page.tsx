import { Metadata } from "next";
import WidgetPage from "@/components/dashboard/WidgetPage";
import GitHubRepoClient from "./GitHubRepoClient";

export const metadata: Metadata = {
  title: "GitHub Repository",
  description: "Configure your GitHub repository widget.",
};

export default function Page() {
  return (
    <WidgetPage
      title="GitHub Repository"
      description="Live stars, forks and stats from your GitHub repository."
      Client={GitHubRepoClient}
    />
  );
}
