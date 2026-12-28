import CopyButton from "@/app/(main)/_components/CopyButton";
import type { MetricsType } from "@/lib/types";
import { formatRupees } from "../../setup/fees/_components/fees";
import Section from "../Section";
import { formatDate, formatShare } from "../format";
import { getScoreBand } from "./score";

function getSynopsisText(metrics: MetricsType, name: string, now: string) {
  const { score, leads, synopsis } = metrics;
  return [
    `Admissions · ${name} · ${formatDate(now)}`,
    "",
    `Score - ${score.calibrating ? "Calibrating" : `${score.value} (${getScoreBand(score).label})`}`,
    `Pending with school - ${score.pending} of ${score.of}`,
    `Leads - ${leads.total} (new today ${leads.today})`,
    `Applications - ${metrics.applications}`,
    `Visits tomorrow - ${synopsis.visits_tomorrow}`,
    `Offers open - ${synopsis.offers_open}`,
    `Enrolled - ${metrics.enrolled}`,
    `Fees received - ${formatRupees(Number(metrics.fees.received))}`,
  ].join("\n");
}

export default function Synopsis({
  metrics,
  name,
  now,
}: {
  metrics: MetricsType;
  name: string;
  now: string;
}) {
  const { leads, synopsis, accepted, applications } = metrics;
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const items = [
    {
      label: "New leads today",
      value: leads.today,
      description: `Last 7 days ${leads.last7}`,
    },
    {
      label: "Visits tomorrow",
      value: synopsis.visits_tomorrow,
      description: formatDate(tomorrow, {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    },
    {
      label: "Offers open",
      value: synopsis.offers_open,
      description: `${accepted} accepted`,
    },
    {
      label: "Form not submitted, 7+ days",
      value: synopsis.quiet,
      description: formatShare(synopsis.quiet, applications),
    },
  ];

  return (
    <Section
      title="Synopsis"
      description={formatDate(now, {
        weekday: "long",
        day: "numeric",
        month: "long",
      })}
      action={
        <CopyButton label="Copy" text={getSynopsisText(metrics, name, now)} />
      }
    >
      <dl className="grid flex-1 grid-cols-2 gap-3">
        {items.map(({ label, value, description }) => (
          <div key={label} className="rounded-lg bg-secondary p-4">
            <dt className="card-label">{label}</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight md:text-3xl tabular-nums">
              {value}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">
              {description}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
