import type { MetricsType } from "@/lib/types";
import { cn } from "@/lib/utils";
import Section from "../Section";
import { formatDate } from "../format";

export default function Week({ metrics }: { metrics: MetricsType }) {
  const { week, visits_booked, synopsis } = metrics;

  return (
    <Section
      title="This week"
      description={`Visits booked so far: ${visits_booked}`}
    >
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {week.map(({ date, visits }) => (
          <li
            key={date}
            className="flex flex-col items-center gap-1 rounded-lg bg-secondary py-3"
          >
            <span className="text-xs text-muted-foreground">
              {formatDate(date, { weekday: "short" })}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatDate(date, { day: "numeric", month: "short" })}
            </span>
            <span
              className={cn(
                "text-lg font-bold tracking-tight tabular-nums",
                visits ? "text-highlight" : "text-muted-foreground",
              )}
            >
              {visits}
              <span className="sr-only"> visits</span>
            </span>
          </li>
        ))}
      </ul>
      <dl className="divide-y">
        {[
          ["Offers open", synopsis.offers_open],
          ["Form not submitted, 7+ days", synopsis.quiet],
          ["Visits tomorrow", synopsis.visits_tomorrow],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between py-2">
            <dt>{label}</dt>
            <dd className="text-sm font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
