import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteAcademicYearMutationFn } from "@/lib/api";
import type { AcademicYearType } from "@/lib/types";
import AcademicYearSheet from "./AcademicYearSheet";

export default function AcademicYearActions({
  year,
}: {
  year: AcademicYearType;
}) {
  const queryClient = useQueryClient();

  return (
    <div className="flex justify-end">
      <AcademicYearSheet year={year} />
      <DeleteButton
        name={`${year.name}, ${year.campus_name}`}
        description="This can't be undone. A year that already has applications or fee plans can't be deleted, so make it inactive instead."
        mutationFn={() => deleteAcademicYearMutationFn(year.id)}
        onDeleted={() =>
          queryClient.invalidateQueries({ queryKey: ["academic-years"] })
        }
      />
    </div>
  );
}
