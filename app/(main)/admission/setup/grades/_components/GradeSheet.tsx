import FormSheet from "@/app/(main)/_components/FormSheet";
import type { GradeType } from "@/lib/types";
import GradeForm from "./GradeForm";

export default function GradeSheet({ grade }: { grade?: GradeType }) {
  return (
    <FormSheet
      label="grade"
      editName={grade?.name}
      description="Families choose from the active grades of the campus they pick."
    >
      {(close) => <GradeForm grade={grade} onSaved={close} />}
    </FormSheet>
  );
}
