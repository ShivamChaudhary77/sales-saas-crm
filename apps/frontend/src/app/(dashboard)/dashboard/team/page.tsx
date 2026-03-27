import { redirect } from "next/navigation";

import { TeamManagement } from "@/components/team-management";
import { getSession, getTeamUsers } from "@/lib/server-api";

export default async function TeamPage() {
  const sessionUser = await getSession();

  if (!sessionUser) {
    redirect("/login");
  }

  if (sessionUser.role !== "admin") {
    redirect("/dashboard");
  }

  const users = await getTeamUsers();

  return <TeamManagement users={users} />;
}
