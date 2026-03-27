"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState, useTransition } from "react";

import { createLead, createTask, deleteLead, updateLead, updateTask } from "@/lib/api";
import {
  Lead,
  LeadMutationInput,
  LeadStatus,
  Task,
  TaskStatus,
  TeamUser,
} from "@/lib/types";

type LeadManagementProps = {
  initialLeads: Lead[];
  users: TeamUser[];
  tasks: Task[];
};

const defaultFormState: LeadMutationInput = {
  name: "",
  company: "",
  email: "",
  status: "NEW",
  value: 0,
  ownerId: "",
};

const defaultFollowUpState = {
  title: "",
  notes: "",
  dueDate: "",
  assigneeId: "",
};

export function LeadManagement({ initialLeads, users, tasks }: LeadManagementProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "ALL">("ALL");
  const [ownerFilter, setOwnerFilter] = useState<string>("ALL");
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(initialLeads[0]?.id ?? null);
  const [formState, setFormState] = useState<LeadMutationInput>(defaultFormState);
  const [followUpState, setFollowUpState] = useState(defaultFollowUpState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyLeadId, setBusyLeadId] = useState<string | null>(null);
  const [isCreatingFollowUp, setIsCreatingFollowUp] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }),
    [],
  );

  const filteredLeads = useMemo(() => {
    return initialLeads.filter((lead) => {
      const matchesStatus = statusFilter === "ALL" || lead.status === statusFilter;
      const matchesOwner =
        ownerFilter === "ALL" ||
        (ownerFilter === "UNASSIGNED" ? !lead.owner : lead.owner?.id === ownerFilter);

      return matchesStatus && matchesOwner;
    });
  }, [initialLeads, ownerFilter, statusFilter]);

  const selectedLead = useMemo(
    () => initialLeads.find((lead) => lead.id === selectedLeadId) ?? null,
    [initialLeads, selectedLeadId],
  );

  const selectedLeadTasks = useMemo(() => {
    if (!selectedLeadId) {
      return [];
    }

    return tasks.filter((task) => task.lead?.id === selectedLeadId);
  }, [selectedLeadId, tasks]);

  function resetForm() {
    setEditingLeadId(null);
    setFormState(defaultFormState);
  }

  function beginEdit(lead: Lead) {
    setSelectedLeadId(lead.id);
    setEditingLeadId(lead.id);
    setFormState({
      name: lead.name,
      company: lead.company,
      email: lead.email,
      status: lead.status,
      value: lead.value,
      ownerId: lead.owner?.id ?? "",
    });
  }

  function selectLead(leadId: string) {
    setSelectedLeadId(leadId);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      setIsSubmitting(true);
      const payload: LeadMutationInput = {
        ...formState,
        value: Number(formState.value),
        ownerId: formState.ownerId || undefined,
      };

      if (editingLeadId) {
        await updateLead(editingLeadId, payload);
      } else {
        await createLead(payload);
      }

      resetForm();
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while saving the lead.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(leadId: string) {
    if (!confirm("Delete this lead?")) {
      return;
    }

    setError(null);

    try {
      setBusyLeadId(leadId);
      await deleteLead(leadId);
      if (editingLeadId === leadId) {
        resetForm();
      }
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while deleting the lead.",
      );
    } finally {
      setBusyLeadId(null);
    }
  }

  async function handleCreateFollowUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedLead) {
      return;
    }

    setError(null);

    try {
      setIsCreatingFollowUp(true);
      await createTask({
        leadId: selectedLead.id,
        title: followUpState.title,
        notes: followUpState.notes || undefined,
        dueDate: followUpState.dueDate || undefined,
        assigneeId: followUpState.assigneeId || undefined,
        status: "TODO",
      });
      setFollowUpState(defaultFollowUpState);
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while creating the follow-up.",
      );
    } finally {
      setIsCreatingFollowUp(false);
    }
  }

  async function handleTaskStatusChange(taskId: string, status: TaskStatus) {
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
          : "Something went wrong while updating the follow-up.",
      );
    } finally {
      setBusyTaskId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="panel rounded-[1.75rem] p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
            {editingLeadId ? "Edit Lead" : "Add Lead"}
          </p>
          <h2
            className="mt-2 text-2xl font-semibold"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {editingLeadId ? "Update lead details" : "Create a new opportunity"}
          </h2>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <Field
              label="Lead name"
              value={formState.name}
              onChange={(value) => setFormState((current) => ({ ...current, name: value }))}
              placeholder="Morgan Alvarez"
            />
            <Field
              label="Company"
              value={formState.company}
              onChange={(value) => setFormState((current) => ({ ...current, company: value }))}
              placeholder="Northwind Labs"
            />
            <Field
              label="Email"
              type="email"
              value={formState.email}
              onChange={(value) => setFormState((current) => ({ ...current, email: value }))}
              placeholder="morgan@company.com"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Status"
                value={formState.status}
                onChange={(value) =>
                  setFormState((current) => ({ ...current, status: value as LeadStatus }))
                }
                options={[
                  { value: "NEW", label: "New" },
                  { value: "QUALIFIED", label: "Qualified" },
                  { value: "PROPOSAL", label: "Proposal" },
                  { value: "WON", label: "Won" },
                  { value: "LOST", label: "Lost" },
                ]}
              />
              <SelectField
                label="Assigned user"
                value={formState.ownerId ?? ""}
                onChange={(value) =>
                  setFormState((current) => ({ ...current, ownerId: value }))
                }
                options={[
                  { value: "", label: "Unassigned" },
                  ...users.map((user) => ({
                    value: user.id,
                    label: `${user.firstName} ${user.lastName}`,
                  })),
                ]}
              />
            </div>

            <Field
              label="Lead value"
              type="number"
              value={String(formState.value)}
              onChange={(value) =>
                setFormState((current) => ({
                  ...current,
                  value: Number(value || 0),
                }))
              }
              placeholder="12000"
            />

            {error ? (
              <div className="rounded-2xl border border-[rgba(199,104,61,0.28)] bg-[rgba(199,104,61,0.08)] px-4 py-3 text-sm text-[var(--warning)]">
                {error}
              </div>
            ) : null}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting || isPending}
                className="flex-1 rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting || isPending
                  ? "Saving..."
                  : editingLeadId
                    ? "Update lead"
                    : "Create lead"}
              </button>
              {editingLeadId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-2xl border border-[var(--border)] bg-white/80 px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-white"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </div>

        <div className="panel rounded-[1.75rem] p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
                Lead Directory
              </p>
              <h2
                className="mt-2 text-2xl font-semibold"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Table view
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <SelectField
                label="Filter by status"
                value={statusFilter}
                onChange={(value) => setStatusFilter(value as LeadStatus | "ALL")}
                options={[
                  { value: "ALL", label: "All statuses" },
                  { value: "NEW", label: "New" },
                  { value: "QUALIFIED", label: "Qualified" },
                  { value: "PROPOSAL", label: "Proposal" },
                  { value: "WON", label: "Won" },
                  { value: "LOST", label: "Lost" },
                ]}
              />
              <SelectField
                label="Filter by assigned user"
                value={ownerFilter}
                onChange={setOwnerFilter}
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

          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-3">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                  <th className="px-4">Lead</th>
                  <th className="px-4">Status</th>
                  <th className="px-4">Assigned</th>
                  <th className="px-4">Value</th>
                  <th className="px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="bg-white/75">
                    <td className="rounded-l-2xl px-4 py-4">
                      <div className="font-semibold">{lead.name}</div>
                      <div className="text-sm text-[var(--muted)]">{lead.company}</div>
                      <div className="text-sm text-[var(--muted)]">{lead.email}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-[rgba(15,123,108,0.1)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
                        {lead.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-[var(--muted)]">
                      {lead.owner ? `${lead.owner.firstName} ${lead.owner.lastName}` : "Unassigned"}
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold">
                      {currencyFormatter.format(lead.value)}
                    </td>
                    <td className="rounded-r-2xl px-4 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => selectLead(lead.id)}
                          className="rounded-full border border-[var(--border)] bg-[rgba(23,50,33,0.05)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:bg-[rgba(23,50,33,0.1)]"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => beginEdit(lead)}
                          className="rounded-full border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:bg-[rgba(15,123,108,0.06)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyLeadId === lead.id}
                          onClick={() => handleDelete(lead.id)}
                          className="rounded-full border border-[rgba(199,104,61,0.25)] bg-[rgba(199,104,61,0.08)] px-3 py-2 text-xs font-semibold text-[var(--warning)] transition hover:bg-[rgba(199,104,61,0.16)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {busyLeadId === lead.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!filteredLeads.length ? (
              <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
                No leads match the current filters.
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
        <div className="panel rounded-[1.75rem] p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
            Lead Details
          </p>
          <h2
            className="mt-2 text-2xl font-semibold"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {selectedLead ? selectedLead.name : "Choose a lead"}
          </h2>

          {selectedLead ? (
            <div className="mt-6 space-y-5">
              <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-5">
                <p className="text-sm text-[var(--muted)]">{selectedLead.company}</p>
                <p className="mt-2 text-sm text-[var(--muted)]">{selectedLead.email}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[rgba(15,123,108,0.1)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
                    {selectedLead.status.replace("_", " ")}
                  </span>
                  <span className="rounded-full bg-[rgba(23,50,33,0.08)] px-3 py-1 text-xs font-semibold">
                    {selectedLead.owner
                      ? `${selectedLead.owner.firstName} ${selectedLead.owner.lastName}`
                      : "Unassigned"}
                  </span>
                </div>
              </div>

              <form className="space-y-4" onSubmit={handleCreateFollowUp}>
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">
                    Add Follow-up
                  </p>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    Create the next action for this lead without leaving the details panel.
                  </p>
                </div>

                <Field
                  label="Task title"
                  value={followUpState.title}
                  onChange={(value) =>
                    setFollowUpState((current) => ({ ...current, title: value }))
                  }
                  placeholder="Call to discuss pricing"
                />

                <TextAreaField
                  label="Notes"
                  value={followUpState.notes}
                  onChange={(value) =>
                    setFollowUpState((current) => ({ ...current, notes: value }))
                  }
                  placeholder="Capture the key context for the next outreach."
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <SelectField
                    label="Assign to"
                    value={followUpState.assigneeId}
                    onChange={(value) =>
                      setFollowUpState((current) => ({ ...current, assigneeId: value }))
                    }
                    options={[
                      { value: "", label: "Unassigned" },
                      ...users.map((user) => ({
                        value: user.id,
                        label: `${user.firstName} ${user.lastName}`,
                      })),
                    ]}
                  />
                  <Field
                    label="Due date"
                    type="date"
                    required={false}
                    value={followUpState.dueDate}
                    onChange={(value) =>
                      setFollowUpState((current) => ({ ...current, dueDate: value }))
                    }
                    placeholder=""
                  />
                </div>

                <button
                  type="submit"
                  disabled={isCreatingFollowUp || isPending}
                  className="w-full rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreatingFollowUp || isPending ? "Saving follow-up..." : "Create follow-up"}
                </button>
              </form>
            </div>
          ) : (
            <div className="mt-6 rounded-[1.5rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
              Pick a lead from the table to view details and add a follow-up task.
            </div>
          )}
        </div>

        <div className="panel rounded-[1.75rem] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
                Follow-up Timeline
              </p>
              <h2
                className="mt-2 text-2xl font-semibold"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {selectedLead ? `Tasks for ${selectedLead.name}` : "Lead tasks"}
              </h2>
            </div>
            <div className="rounded-full bg-[rgba(15,123,108,0.08)] px-3 py-1 text-sm font-medium text-[var(--primary-dark)]">
              {selectedLeadTasks.length} tasks
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {selectedLeadTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{task.title}</h3>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {task.notes ?? "No notes added yet."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-[var(--muted)]">
                      <span>
                        {task.assignee
                          ? `Assigned to ${task.assignee.firstName} ${task.assignee.lastName}`
                          : "Unassigned"}
                      </span>
                      <span>
                        {task.dueDate
                          ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                          : "No due date"}
                      </span>
                    </div>
                  </div>

                  <label className="block min-w-44">
                    <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      Status
                    </span>
                    <select
                      value={task.status}
                      disabled={busyTaskId === task.id}
                      onChange={(event) =>
                        handleTaskStatusChange(task.id, event.target.value as TaskStatus)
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

            {!selectedLeadTasks.length ? (
              <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
                Follow-up tasks for this lead will appear here.
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
};

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = true,
}: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--muted)]">{label}</span>
      <input
        className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)]"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}

type TextAreaFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

function TextAreaField({ label, value, onChange, placeholder }: TextAreaFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--muted)]">{label}</span>
      <textarea
        className="min-h-28 w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

type SelectFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
};

function SelectField({ label, value, onChange, options }: SelectFieldProps) {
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
