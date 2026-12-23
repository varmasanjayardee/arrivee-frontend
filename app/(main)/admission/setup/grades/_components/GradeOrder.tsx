import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reorderGradesMutationFn } from "@/lib/api";
import type { GradeType } from "@/lib/types";

export default function GradeOrder({
  grade,
  grades,
}: {
  grade: GradeType;
  grades: readonly GradeType[];
}) {
  const queryClient = useQueryClient();
  const index = grades.findIndex(({ id }) => id === grade.id);
  const { mutate, isPending, error } = useMutation({
    mutationFn: (newIndex: number) => {
      const ids = grades.map(({ id }) => id);
      ids.splice(newIndex, 0, ...ids.splice(index, 1));
      return reorderGradesMutationFn(grade.campus, ids);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["grades"] }),
  });

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${grade.name} up`}
        disabled={isPending || index === 0}
        onClick={() => mutate(index - 1)}
      >
        <ArrowUp />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${grade.name} down`}
        disabled={isPending || index === grades.length - 1}
        onClick={() => mutate(index + 1)}
      >
        <ArrowDown />
      </Button>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );
}
