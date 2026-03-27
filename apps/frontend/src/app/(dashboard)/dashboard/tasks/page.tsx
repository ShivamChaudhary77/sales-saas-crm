import { TaskManagement } from "@/components/task-management";
import { getTaskManagementData } from "@/lib/server-api";

export default async function TasksPage() {
  const { tasks, users, leads } = await getTaskManagementData();

  return <TaskManagement tasks={tasks} users={users} leads={leads} />;
}
