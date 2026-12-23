import type { ReactNode } from "react";
import type { MetricsType, OverviewType } from "@/lib/types";
import { formatRupees } from "../../setup/fees/_components/fees";
import ReportTable from "../ReportTable";
import Section from "../Section";
import ScoreRing from "./ScoreRing";

const ROWS: [string, (metrics: MetricsType) => ReactNode][] = [
  ["Leads", ({ leads }) => leads.total],
  ["Applications", ({ applications }) => applications],
  ["Pending with school", ({ score }) => score.pending],
  ["Visits booked", ({ visits_booked }) => visits_booked],
  ["Offered", ({ offered }) => offered],
  ["Accepted", ({ accepted }) => accepted],
  ["Enrolled", ({ enrolled }) => enrolled],
  ["Fees received", ({ fees }) => formatRupees(Number(fees.received))],
];

export default function CampusComparison({
  scope,
  campuses,
}: Pick<OverviewType, "scope" | "campuses">) {
  const columns = [...campuses, { ...scope, campus_id: 0, name: "All campuses" }];
  const withoutCampus = scope.leads.no_campus;

  return (
    <Section
      title="Campuses"
      description={
        withoutCampus
          ? `${withoutCampus} of the leads have no campus chosen yet.`
          : undefined
      }
    >
      <ReportTable
        head={[
          <span key="measure" className="sr-only">
            Measure
          </span>,
          ...columns.map(({ campus_id, name, score }) => (
            <span
              key={campus_id}
              className="inline-flex items-center gap-2 py-2 tracking-normal text-foreground normal-case"
            >
              <ScoreRing score={score} className="size-8" />
              {name}
            </span>
          )),
        ]}
        rows={ROWS.map(([label, getValue]) => ({
          key: label,
          cells: [label, ...columns.map(getValue)],
        }))}
      />
    </Section>
  );
}
