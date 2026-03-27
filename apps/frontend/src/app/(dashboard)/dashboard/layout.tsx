import { redirect } from "next/navigation";

import { DashboardHeader } from "@/components/dashboard-header";
import { Sidebar } from "@/components/sidebar";
import { getSession } from "@/lib/server-api";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sessionUser = await getSession();

  if (!sessionUser) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 p-4 md:p-6">
        <Sidebar />
        <div className="flex min-h-[calc(100vh-2rem)] flex-1 flex-col rounded-[2rem] border border-[var(--border)] bg-white/45 p-4 shadow-[0_20px_80px_rgba(20,40,28,0.08)] backdrop-blur md:p-6">
          <DashboardHeader sessionUser={sessionUser} />
          <main className="mt-6 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
