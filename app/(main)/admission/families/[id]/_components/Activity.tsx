import type { FamilyType } from "@/lib/types";
import ReportTable from "../../../_components/ReportTable";
import Section from "../../../_components/Section";
import { formatDateTime } from "../../../_components/format";

export default function Activity({
  file: { activity },
  childId,
}: {
  file: FamilyType;
  childId: number;
}) {
  return (
    <Section
      title="Audit"
      description="What the team and the family did, newest first"
    >
      <ReportTable
        isText
        head={["When", "Who", "What"]}
        rows={activity
          .filter(({ application }) => !application || application === childId)
          .map(({ id, at, by, text }) => ({
            key: String(id),
            cells: [formatDateTime(at), by, text],
          }))}
      />
    </Section>
  );
}
