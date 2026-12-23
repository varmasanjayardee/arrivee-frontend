import type { ClassCounts, MetricsType } from "@/lib/types";
import ReportTable from "../ReportTable";
import Section from "../Section";

const COUNTS: (keyof ClassCounts)[] = [
  "applied",
  "offered",
  "accepted",
  "enrolled",
];

export default function Classes({
  classes,
}: Pick<MetricsType, "classes">) {
  return (
    <Section
      title="Classes"
      description={classes.length ? undefined : "No applications yet."}
    >
      {classes.length > 0 && (
        <ReportTable
          head={["Class", ...COUNTS]}
          rows={classes.flatMap(({ year, grades }) => [
            {
              key: year,
              isHeading: true,
              cells: [
                year,
                ...COUNTS.map((name) =>
                  grades.reduce((total, grade) => total + grade[name], 0),
                ),
              ],
            },
            ...grades.map((grade) => ({
              key: `${year}-${grade.grade}`,
              cells: [grade.grade, ...COUNTS.map((name) => grade[name])],
            })),
          ])}
        />
      )}
    </Section>
  );
}
