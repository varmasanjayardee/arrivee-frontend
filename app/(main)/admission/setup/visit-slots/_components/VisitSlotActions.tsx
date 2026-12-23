import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteVisitSlotMutationFn } from "@/lib/api";
import type { VisitSlotType } from "@/lib/types";
import VisitSlotSheet from "./VisitSlotSheet";
import { getSlotName } from "./time";

export default function VisitSlotActions({ slot }: { slot: VisitSlotType }) {
  const queryClient = useQueryClient();

  return (
    <div className="flex justify-end">
      <VisitSlotSheet slot={slot} />
      <DeleteButton
        name={getSlotName(slot)}
        description="This can't be undone. A slot that families have booked can't be deleted."
        mutationFn={() => deleteVisitSlotMutationFn(slot.id)}
        onDeleted={() =>
          queryClient.invalidateQueries({ queryKey: ["visit-slots"] })
        }
      />
    </div>
  );
}
