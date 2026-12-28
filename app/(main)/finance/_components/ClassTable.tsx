import type { FinanceSummaryType } from "@/lib/types";
import { getPercent } from "../../admission/_components/format";
import ReportTable from "../../admission/_components/ReportTable";
import Section from "../../admission/_components/Section";
import { formatRupees } from "../../admission/setup/fees/_components/fees";

export default function ClassTable({
  classes,
}: Pick<FinanceSummaryType, "classes">) {
  const rows = classes.map(({ label, ...row }) => ({
    label,
    received: Number(row.received),
    toCheck: Number(row.to_check),
    toCollect: Number(row.to_collect),
  }));
  const total = rows.reduce(
    (sum, row) => ({
      label: "All classes",
      received: sum.received + row.received,
      toCheck: sum.toCheck + row.toCheck,
      toCollect: sum.toCollect + row.toCollect,
    }),
    { label: "All classes", received: 0, toCheck: 0, toCollect: 0 },
  );

  return (
    <Section
      title="Fees by class"
      description={rows.length ? undefined : "No fees to show yet."}
    >
      {rows.length > 0 && (
        <ReportTable
          head={[
            "Class",
            "Raised",
            "Collected",
            "To check",
            "To collect",
            "Share collected",
          ]}
          rows={[...rows, total].map((row, index) => {
            const raised = row.received + row.toCheck + row.toCollect;
            return {
              key: `${index}-${row.label}`,
              isHeading: index === rows.length,
              cells: [
                row.label,
                ...[raised, row.received, row.toCheck, row.toCollect].map(
                  formatRupees,
                ),
                getPercent(row.received, raised),
              ],
            };
          })}
        />
      )}
    </Section>
  );
}
