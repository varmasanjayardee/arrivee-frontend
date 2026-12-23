import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteStaffMutationFn } from "@/lib/api";
import type { StaffType } from "@/lib/types";
import StaffSheet from "./StaffSheet";
import { getStaffName } from "./staff";

export default function StaffActions({ staff }: { staff: StaffType }) {
  const queryClient = useQueryClient();

  return (
    <div className="flex justify-end">
      <StaffSheet kind={staff.kind} staff={staff} />
      <DeleteButton
        name={getStaffName(staff)}
        description={
          staff.kind === "counsellor"
            ? "Their sign-in is deleted too, and their families are left without a counsellor. This can't be undone."
            : "Their sign-in is deleted too. This can't be undone."
        }
        mutationFn={() => deleteStaffMutationFn(staff.id)}
        onDeleted={() => queryClient.invalidateQueries({ queryKey: ["staff"] })}
      />
    </div>
  );
}
