import { LeadManagement } from "@/components/lead-management";
import { getLeadManagementData } from "@/lib/server-api";

export default async function LeadsPage() {
  const { leads, users, tasks } = await getLeadManagementData();

  return <LeadManagement initialLeads={leads} users={users} tasks={tasks} />;
}
