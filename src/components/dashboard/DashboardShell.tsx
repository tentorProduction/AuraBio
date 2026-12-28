"use client";

import Sidebar from "@/components/dashboard/Sidebar";

interface DashboardShellProps {
  children: React.ReactNode;
  username?: string;
  userId?: number;
  isAdmin?: boolean;
  avatarUrl?: string;
  decorationUrl?: string;
  decorationHue?: number;
}

const DashboardShell = ({ children, username, userId, isAdmin, avatarUrl, decorationUrl, decorationHue }: DashboardShellProps) => {
  return (
    <div className="h-screen bg-[#050505] flex flex-col md:flex-row overflow-hidden" style={{ fontFamily: "var(--font-comfortaa)" }}>
      <Sidebar username={username} userId={userId} isAdmin={isAdmin} avatarUrl={avatarUrl} decorationUrl={decorationUrl} decorationHue={decorationHue} />

      <main className="flex-1 min-h-0 p-3 sm:p-4 md:pl-0 flex">
        <div className="flex-1 min-w-0 bg-[#0c0c0c] border border-white/4 rounded-[1.5rem] sm:rounded-[2.5rem] relative overflow-hidden">

          <div className="absolute inset-0 px-4 sm:px-8 lg:px-12 py-6 sm:py-8 lg:py-10 overflow-y-auto custom-scrollbar">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardShell;
