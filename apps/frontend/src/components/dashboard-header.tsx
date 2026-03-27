import { SessionUser } from "@/lib/types";

type DashboardHeaderProps = {
  sessionUser: SessionUser;
};

export function DashboardHeader({ sessionUser }: DashboardHeaderProps) {
  return (
    <header className="panel rounded-[1.75rem] px-5 py-4 md:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
            Revenue cockpit
          </p>
          <h1
            className="mt-2 text-2xl font-semibold md:text-3xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Welcome back, {sessionUser.firstName}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {sessionUser.tenantName} is connected to the NestJS API with JWT auth.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-full border border-[var(--border)] bg-white/70 px-4 py-2 text-sm text-[var(--muted)] md:block">
            Tenant secured
          </div>
          <button className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white">
            New lead
          </button>
        </div>
      </div>
    </header>
  );
}
