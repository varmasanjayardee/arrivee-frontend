import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteFeePlanMutationFn } from "@/lib/api";
import type { FeePlanType } from "@/lib/types";
import FeePlanSheet, { getPlanName } from "./FeePlanSheet";

export default function FeePlanActions({ plan }: { plan: FeePlanType }) {
  const queryClient = useQueryClient();

  return (
    <div className="flex justify-end">
      <FeePlanSheet plan={plan} />
      <DeleteButton
        name={getPlanName(plan)}
        description="Families in these grades won't have this fee to pay until you add another plan."
        mutationFn={() => deleteFeePlanMutationFn(plan.id)}
        onDeleted={() =>
          queryClient.invalidateQueries({ queryKey: ["fee-plans"] })
        }
      />
    </div>
  );
}
