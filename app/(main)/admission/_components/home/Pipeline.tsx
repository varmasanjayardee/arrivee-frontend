import type { MetricsType } from "@/lib/types";
import ReportTable from "../ReportTable";
import Section from "../Section";
import { formatCount, getPercent } from "../format";

function Count({ value, note }: { value: number; note: string }) {
  return (
    <>
      <p className="font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{note}</p>
    </>
  );
}

function Bar({
  here,
  moved,
  of,
}: {
  here: number;
  moved: number;
  of: number;
}) {
  return (
    <div aria-hidden className="h-2.5 w-64">
      <div
        className="flex h-full overflow-hidden rounded-full"
        style={{ width: getPercent(here + moved, of) }}
      >
        <span className="bg-highlight" style={{ flex: here }} />
        <span className="bg-highlight/35" style={{ flex: moved }} />
      </div>
    </div>
  );
}

function Legend() {
  return (
    <span className="flex items-center gap-3 tracking-normal normal-case">
      <span className="flex items-center gap-1">
        <span className="size-2.5 rounded-full bg-highlight" />
        Still here
      </span>
      <span className="flex items-center gap-1">
        <span className="size-2.5 rounded-full bg-highlight/35" />
        Moved on
      </span>
    </span>
  );
}

export default function Pipeline({ metrics }: { metrics: MetricsType }) {
  const { leads, pipeline, applications, enrolled } = metrics;

  return (
    <Section
      title="Pipeline"
      description={
        pipeline.length
          ? `${formatCount(leads.applied, "lead")} applied for ${applications} ${applications === 1 ? "child" : "children"}.`
          : "Publish the journey to see its steps here."
      }
    >
      <ReportTable
        head={["Step", "Total", "Still here", "Moved on", <Legend key="bar" />]}
        rows={[
          {
            key: "leads",
            cells: [
              "Leads",
              <Count key="total" value={leads.total} note="100%" />,
              <Count
                key="here"
                value={leads.not_started}
                note={`${getPercent(leads.not_started, leads.total)} not started`}
              />,
              <Count
                key="moved"
                value={leads.applied}
                note={`${getPercent(leads.applied, leads.total)} applied`}
              />,
              <Bar
                key="bar"
                here={leads.not_started}
                moved={leads.applied}
                of={leads.total}
              />,
            ],
          },
          ...pipeline.map(({ step, label, here, moved }, index) => {
            const total = here + moved;
            return {
              key: step,
              cells: [
                `${index + 1}. ${label}`,
                <Count
                  key="total"
                  value={total}
                  note={`${getPercent(total, applications)} of ${applications}`}
                />,
                <Count key="here" value={here} note={getPercent(here, total)} />,
                <Count
                  key="moved"
                  value={moved}
                  note={getPercent(moved, total)}
                />,
                <Bar key="bar" here={here} moved={moved} of={applications} />,
              ],
            };
          }),
          {
            key: "enrolled",
            isHeading: true,
            cells: [
              "Enrolled",
              <Count
                key="total"
                value={enrolled}
                note={`${getPercent(enrolled, applications)} of ${applications}`}
              />,
              "",
              "",
              "",
            ],
          },
        ]}
      />
    </Section>
  );
}
