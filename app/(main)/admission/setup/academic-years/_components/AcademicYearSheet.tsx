import FormSheet from "@/app/(main)/_components/FormSheet";
import type { AcademicYearType } from "@/lib/types";
import AcademicYearForm from "./AcademicYearForm";

export default function AcademicYearSheet({
  year,
}: {
  year?: AcademicYearType;
}) {
  return (
    <FormSheet
      label="academic year"
      editName={year?.name}
      description="Families choose from the active years that are open for admission."
    >
      {(close) => <AcademicYearForm year={year} onSaved={close} />}
    </FormSheet>
  );
}
