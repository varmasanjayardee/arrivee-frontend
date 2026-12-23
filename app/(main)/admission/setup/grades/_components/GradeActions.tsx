import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteGradeMutationFn } from "@/lib/api";
import type { GradeType } from "@/lib/types";
import GradeSheet from "./GradeSheet";

export default function GradeActions({ grade }: { grade: GradeType }) {
  const queryClient = useQueryClient();

  return (
    <div className="flex justify-end">
      <GradeSheet grade={grade} />
      <DeleteButton
        name={`${grade.name}, ${grade.campus_name}`}
        description="This can't be undone. A grade that already has applications can't be deleted, so make it inactive instead."
        mutationFn={() => deleteGradeMutationFn(grade.id)}
        onDeleted={() =>
          queryClient.invalidateQueries({ queryKey: ["grades"] })
        }
      />
    </div>
  );
}
