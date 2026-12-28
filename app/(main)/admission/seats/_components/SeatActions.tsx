import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { Button } from "@/components/ui/button";
import { deleteSeatMutationFn } from "@/lib/api";
import type { SeatType } from "@/lib/types";

export default function SeatActions({
  seat: { id, grade_name },
  onOpen,
}: {
  seat: SeatType;
  onOpen: () => void;
}) {
  const queryClient = useQueryClient();

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="sm"
        aria-label={`Seat map, ${grade_name}`}
        onClick={onOpen}
      >
        Seat map
      </Button>
      {id && (
        <DeleteButton
          name={`the seats of ${grade_name}`}
          description="Every seat figure of this class is cleared for the year. Applications stay as they are."
          mutationFn={() => deleteSeatMutationFn(id)}
          onDeleted={() =>
            queryClient.invalidateQueries({ queryKey: ["admissions"] })
          }
        />
      )}
    </div>
  );
}
