import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteVisitSlotMutationFn } from "@/lib/api";
import type { VisitSlotType } from "@/lib/types";

export default function DeleteSelectedSlots({
  slots,
}: {
  slots: VisitSlotType[];
}) {
  const queryClient = useQueryClient();
  const refreshSlots = () =>
    queryClient.invalidateQueries({ queryKey: ["visit-slots"] });

  async function deleteSlots() {
    const results = await Promise.allSettled(
      slots.map((slot) => deleteVisitSlotMutationFn(slot.id)),
    );
    const failed = results.filter((result) => result.status === "rejected");
    if (failed.length === 0) return;
    await refreshSlots();
    throw new Error(
      `${failed.length} of ${slots.length} not deleted. ${failed[0].reason.message}`,
    );
  }

  return (
    <DeleteButton
      name={slots.length === 1 ? "1 slot" : `${slots.length} slots`}
      description="This can't be undone. Slots that families have booked are kept."
      showName
      mutationFn={deleteSlots}
      onDeleted={refreshSlots}
    />
  );
}
