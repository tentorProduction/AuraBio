import StaleTabGuard from "@/components/dashboard/StaleTabGuard";
import { getSessionUserId } from "@/lib/auth/session";
import { getUserById } from "@/lib/features/users/db";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { UnsavedChangesProvider } from "@/components/dashboard/UnsavedChangesProvider";
import { profileFontVariables } from "@/lib/profile-fonts";
import PickUsernameModal from "@/components/dashboard/PickUsernameModal";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = await getSessionUserId();

  if (!userId) {
    redirect("/signin");
  }

  // Without a database, still render the shell in local preview.
  const user = await getUserById(userId).catch((err) => {
    if (process.env.DEV_SKIP_AUTH !== "1") throw err;
    return null;
  });

  return (
    <div className={`${profileFontVariables} dashboard-no-caret dash-ui contents`}>
    <UnsavedChangesProvider>
    <StaleTabGuard />
    <DashboardShell
      username={user?.username ?? undefined}
      userId={user?.id}
      isAdmin={user?.role === "admin"}
      avatarUrl={user?.avatarUrl ?? undefined}
      decorationUrl={user?.avatarDecorationUrl ?? undefined}
      decorationHue={user?.avatarDecorationHue ?? 0}
    >
      {children}
    </DashboardShell>
    {user?.needsUsername && <PickUsernameModal />}
    </UnsavedChangesProvider>
    </div>
  );
}
