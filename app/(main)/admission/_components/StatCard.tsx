import type { ReactNode } from "react";

export default function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value?: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-xl font-semibold tabular-nums">{value ?? "–"}</p>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
