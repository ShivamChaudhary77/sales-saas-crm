"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { moveLeadToStage } from "@/lib/api";
import { PipelineStage, TeamUser } from "@/lib/types";

type PipelineBoardProps = {
  stages: PipelineStage[];
  users: TeamUser[];
};

export function PipelineBoard({ stages, users }: PipelineBoardProps) {
  const router = useRouter();
  const [draggingLeadId, setDraggingLeadId] = useState<string | null>(null);
  const [busyStageId, setBusyStageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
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

  const userMap = useMemo(
    () => new Map(users.map((user) => [user.id, `${user.firstName} ${user.lastName}`])),
    [users],
  );

  function handleDragStart(leadId: string) {
    setDraggingLeadId(leadId);
    setError(null);
  }

  function handleDragEnd() {
    setDraggingLeadId(null);
  }

  async function handleDrop(stageId: string) {
    if (!draggingLeadId) {
      return;
    }

    try {
      setBusyStageId(stageId);
      await moveLeadToStage({
        leadId: draggingLeadId,
        stageId,
      });
      startTransition(() => {
        router.refresh();
      });
    } catch (dropError) {
      setError(
        dropError instanceof Error
          ? dropError.message
          : "Something went wrong while moving the lead.",
      );
    } finally {
      setBusyStageId(null);
      setDraggingLeadId(null);
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-3xl border border-[rgba(199,104,61,0.3)] bg-[rgba(199,104,61,0.1)] px-4 py-3 text-sm text-[var(--ink)]">
          {error}
        </div>
      ) : null}

      <section className="panel rounded-[1.75rem] p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
              Pipeline Board
            </p>
            <h2
              className="mt-2 text-2xl font-semibold"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Drag leads between stages
            </h2>
          </div>
          <div className="rounded-full bg-[rgba(15,123,108,0.08)] px-3 py-1 text-sm font-medium text-[var(--primary-dark)]">
            {isPending ? "Updating..." : `${stages.length} stages`}
          </div>
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-5">
          {stages.map((stage) => (
            <div
              key={stage.id}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => void handleDrop(stage.id)}
              className="rounded-[1.5rem] border border-[var(--border)] bg-white/65 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                    Stage {stage.order}
                  </p>
                  <h3
                    className="mt-1 text-lg font-semibold"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    {stage.name}
                  </h3>
                </div>
                <span className="rounded-full bg-[rgba(23,50,33,0.08)] px-3 py-1 text-xs font-semibold">
                  {stage.leads.length}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {stage.leads.map((lead) => (
                  <article
                    key={lead.id}
                    draggable
                    onDragStart={() => handleDragStart(lead.id)}
                    onDragEnd={handleDragEnd}
                    className="cursor-grab rounded-[1.25rem] border border-[var(--border)] bg-white p-4 shadow-[0_12px_30px_rgba(20,40,28,0.06)] transition hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-base font-semibold">{lead.name}</h4>
                        <p className="text-sm text-[var(--muted)]">{lead.company}</p>
                      </div>
                      <span className="rounded-full bg-[rgba(15,123,108,0.08)] px-2 py-1 text-[11px] font-semibold text-[var(--primary-dark)]">
                        {lead.status}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-[var(--muted)]">{lead.email}</p>
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <span className="font-semibold">{currencyFormatter.format(lead.value)}</span>
                      <span className="text-[var(--muted)]">
                        {lead.owner
                          ? userMap.get(lead.owner.id) ?? `${lead.owner.firstName} ${lead.owner.lastName}`
                          : "Unassigned"}
                      </span>
                    </div>
                  </article>
                ))}

                {!stage.leads.length ? (
                  <div className="rounded-[1.25rem] border border-dashed border-[var(--border)] px-4 py-6 text-center text-sm text-[var(--muted)]">
                    {busyStageId === stage.id ? "Dropping lead..." : "Drop a lead here"}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
