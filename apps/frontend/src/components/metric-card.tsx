import clsx from "clsx";

type MetricCardProps = {
  label: string;
  value: string;
  accent: "teal" | "amber" | "slate" | "rose";
};

const accentClasses: Record<MetricCardProps["accent"], string> = {
  teal: "from-[rgba(15,123,108,0.12)] to-white/70",
  amber: "from-[rgba(199,104,61,0.14)] to-white/70",
  slate: "from-[rgba(23,50,33,0.12)] to-white/70",
  rose: "from-[rgba(178,94,94,0.14)] to-white/70",
};

export function MetricCard({ label, value, accent }: MetricCardProps) {
  return (
    <div
      className={clsx(
        "panel rounded-[1.75rem] bg-gradient-to-br p-5",
        accentClasses[accent],
      )}
    >
      <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{label}</p>
      <p
        className="mt-4 text-3xl font-semibold"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {value}
      </p>
    </div>
  );
}
