import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import {
  deleteApplicationMutationFn,
  updateApplicationMutationFn,
} from "@/lib/api";
import type { ApplicationDetailType } from "@/lib/types";
import { APPLICATION_STATUSES } from "../../../_components/ApplicationStatus";

export default function ChildControls({
  application: { id, status, child_name, reference },
}: {
  application: ApplicationDetailType;
}) {
  const queryClient = useQueryClient();
  const { mutate, isError, error } = useAdmissionMutation((status: string) =>
    updateApplicationMutationFn(id, { status }),
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      <OptionSelect
        key={`${status}-${isError}`}
        id="application-status"
        ariaLabel="Status"
        className="w-40"
        defaultValue={status}
        options={[...APPLICATION_STATUSES]}
        onChange={mutate}
      />
      <DeleteButton
        name={child_name || reference}
        description="This application leaves every list. The family stays."
        mutationFn={() => deleteApplicationMutationFn(id)}
        onDeleted={() =>
          queryClient.invalidateQueries({ queryKey: ["admissions"] })
        }
      />
    </div>
  );
}
