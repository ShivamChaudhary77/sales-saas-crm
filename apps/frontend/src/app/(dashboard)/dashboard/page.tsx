import { MetricCard } from "@/components/metric-card";
import { getDashboardData } from "@/lib/server-api";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default async function DashboardPage() {
  const { leads, tasks, pipeline, error } = await getDashboardData();

  const activeLeads = leads.filter((lead) => !["WON", "LOST"].includes(lead.status));
  const openTasks = tasks.filter((task) => task.status !== "DONE");
  const forecast = activeLeads.reduce((sum, lead) => sum + lead.value, 0);
  const pipelineContacts = pipeline.reduce((sum, stage) => sum + stage._count.leads, 0);

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-3xl border border-[rgba(199,104,61,0.3)] bg-[rgba(199,104,61,0.1)] px-4 py-3 text-sm text-[var(--ink)]">
          {error}
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Open Leads" value={String(activeLeads.length)} accent="teal" />
        <MetricCard label="Open Tasks" value={String(openTasks.length)} accent="amber" />
        <MetricCard label="Forecast Value" value={currencyFormatter.format(forecast)} accent="slate" />
        <MetricCard label="Contacts in Pipeline" value={String(pipelineContacts)} accent="rose" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="panel rounded-[1.75rem] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
                  Pipeline Overview
                </p>
                <h2
                  className="mt-2 text-2xl font-semibold"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Stages and momentum
                </h2>
              </div>
              <span className="rounded-full bg-[rgba(15,123,108,0.12)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
                Live from Nest API
              </span>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {pipeline.map((stage) => (
                <div
                  key={stage.id}
                  className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-[var(--muted)]">Stage {stage.order}</p>
                      <h3
                        className="mt-1 text-xl font-semibold"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        {stage.name}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[rgba(23,50,33,0.08)] px-3 py-1 text-sm font-medium">
                      {stage._count.leads} leads
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-[1.75rem] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
                  Recent Leads
                </p>
                <h2
                  className="mt-2 text-2xl font-semibold"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Sales opportunities
                </h2>
              </div>
            </div>
            <div className="mt-6 space-y-4">
              {leads.length ? (
                leads.slice(0, 5).map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-col gap-3 rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-5 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <h3 className="text-lg font-semibold">{lead.name}</h3>
                      <p className="text-sm text-[var(--muted)]">
                        {lead.company} - {lead.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[rgba(15,123,108,0.1)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
                        {lead.stage?.name ?? "Unassigned"}
                      </span>
                      <span className="text-sm font-semibold">{currencyFormatter.format(lead.value)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
                  Leads will appear here once the backend has data.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="panel rounded-[1.75rem] p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
            Pending Follow-ups
          </p>
          <h2
            className="mt-2 text-2xl font-semibold"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            What the team should tackle next
          </h2>
          <div className="mt-6 space-y-4">
            {openTasks.length ? (
              openTasks.slice(0, 6).map((task) => (
                <div
                  key={task.id}
                  className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">{task.title}</h3>
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {task.notes ?? "No notes yet for this task."}
                      </p>
                      <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                        {task.lead
                          ? `${task.lead.name} at ${task.lead.company}`
                          : "Lead not linked"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[rgba(199,104,61,0.12)] px-3 py-1 text-xs font-semibold text-[var(--warning)]">
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="mt-4 text-sm text-[var(--muted)]">
                    {task.assignee
                      ? `Assigned to ${task.assignee.firstName} ${task.assignee.lastName}`
                      : "Unassigned"}
                  </div>
                  <div className="mt-1 text-sm text-[var(--muted)]">
                    {task.dueDate
                      ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                      : "No due date"}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
                Tasks will appear here once the backend has data.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
