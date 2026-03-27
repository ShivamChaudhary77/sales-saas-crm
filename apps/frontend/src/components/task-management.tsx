"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { updateTask } from "@/lib/api";
import { Lead, Task, TaskStatus, TeamUser } from "@/lib/types";

type TaskManagementProps = {
  tasks: Task[];
  users: TeamUser[];
  leads: Lead[];
};

export function TaskManagement({ tasks, users, leads }: TaskManagementProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "ALL">("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("ALL");
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === "ALL" || task.status === statusFilter;
      const matchesAssignee =
        assigneeFilter === "ALL" ||
        (assigneeFilter === "UNASSIGNED" ? !task.assignee : task.assignee?.id === assigneeFilter);

      return matchesStatus && matchesAssignee;
    });
  }, [assigneeFilter, statusFilter, tasks]);

  const pendingCount = tasks.filter((task) => task.status !== "DONE").length;
  const linkedLeadCount = new Set(tasks.map((task) => task.lead?.id).filter(Boolean)).size;

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    setError(null);

    try {
      setBusyTaskId(taskId);
      await updateTask(taskId, { status });
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while updating the task.",
      );
    } finally {
      setBusyTaskId(null);
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-3xl border border-[rgba(199,104,61,0.3)] bg-[rgba(199,104,61,0.1)] px-4 py-3 text-sm text-[var(--ink)]">
          {error}
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Pending Tasks" value={String(pendingCount)} />
        <StatCard label="Leads With Follow-ups" value={String(linkedLeadCount)} />
        <StatCard label="Workspace Members" value={String(users.length)} />
      </section>

      <section className="panel rounded-[1.75rem] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
              Task List
            </p>
            <h2
              className="mt-2 text-2xl font-semibold"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Follow-up queue across the workspace
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <FilterField
              label="Filter by status"
              value={statusFilter}
              onChange={(value) => setStatusFilter(value as TaskStatus | "ALL")}
              options={[
                { value: "ALL", label: "All statuses" },
                { value: "TODO", label: "To do" },
                { value: "IN_PROGRESS", label: "In progress" },
                { value: "DONE", label: "Done" },
              ]}
            />
            <FilterField
              label="Filter by assignee"
              value={assigneeFilter}
              onChange={setAssigneeFilter}
              options={[
                { value: "ALL", label: "All users" },
                { value: "UNASSIGNED", label: "Unassigned" },
                ...users.map((user) => ({
                  value: user.id,
                  label: `${user.firstName} ${user.lastName}`,
                })),
              ]}
            />
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-5"
            >
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold">{task.title}</h3>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {task.notes ?? "No notes yet for this follow-up."}
                    </p>
                  </div>
                  <div className="grid gap-2 text-sm text-[var(--muted)] md:grid-cols-2">
                    <span>
                      Lead:{" "}
                      {task.lead ? `${task.lead.name} at ${task.lead.company}` : "Not linked"}
                    </span>
                    <span>
                      Assignee:{" "}
                      {task.assignee
                        ? `${task.assignee.firstName} ${task.assignee.lastName}`
                        : "Unassigned"}
                    </span>
                    <span>
                      Due:{" "}
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "No due date"}
                    </span>
                    <span>Lead pool: {leads.length} total leads</span>
                  </div>
                </div>

                <label className="block min-w-48">
                  <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    Update status
                  </span>
                  <select
                    value={task.status}
                    disabled={busyTaskId === task.id || isPending}
                    onChange={(event) =>
                      handleStatusChange(task.id, event.target.value as TaskStatus)
                    }
                    className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="TODO">To do</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </label>
              </div>
            </div>
          ))}

          {!filteredTasks.length ? (
            <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
              No follow-up tasks match the current filters.
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

type StatCardProps = {
  label: string;
  value: string;
};

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="panel rounded-[1.5rem] p-5">
      <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{label}</p>
      <p className="mt-3 text-3xl font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
        {value}
      </p>
    </div>
  );
}

type FilterFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
};

function FilterField({ label, value, onChange, options }: FilterFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--muted)]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
