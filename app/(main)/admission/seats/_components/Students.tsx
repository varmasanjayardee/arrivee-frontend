import FormSheetContent from "@/app/(main)/_components/FormSheetContent";
import { Sheet } from "@/components/ui/sheet";
import FamilyLink from "../../_components/FamilyLink";
import { joinText } from "../../_components/format";
import type { StudentPick } from "./SeatOverview";
import { getBucket } from "./figures";

function StudentList({ bucket, rows }: StudentPick) {
  const classes = rows
    .map((row) => ({
      ...row,
      children: row.children.filter((child) => child.bucket === bucket),
    }))
    .filter(({ children }) => children.length > 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-6">
      {classes.map(({ grade, grade_name, campus_name, children }) => (
        <section key={grade} className="flex flex-col gap-3">
          <h3 className="card-label">{joinText(grade_name, campus_name)}</h3>
          <ul className="flex flex-col gap-3">
            {children.map((child) => (
              <li key={child.id}>
                <FamilyLink
                  familyId={child.family}
                  childId={child.id}
                  name={child.name}
                  description={child.step}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function Students({
  picked,
  year,
  onClose,
}: {
  picked: StudentPick | null;
  year: string;
  onClose: () => void;
}) {
  return (
    <Sheet open={!!picked} onOpenChange={(open) => !open && onClose()}>
      {picked && (
        <FormSheetContent
          title={getBucket(picked.bucket).label}
          description={joinText(picked.title, year)}
        >
          <StudentList {...picked} />
        </FormSheetContent>
      )}
    </Sheet>
  );
}
