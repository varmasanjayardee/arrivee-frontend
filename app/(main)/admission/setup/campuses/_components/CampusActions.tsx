import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteCampusMutationFn } from "@/lib/api";
import type { CampusType } from "@/lib/types";
import CampusSheet from "./CampusSheet";

export default function CampusActions({
  campus,
  canDelete,
}: {
  campus: CampusType;
  canDelete: boolean;
}) {
  const queryClient = useQueryClient();

  return (
    <div className="flex justify-end">
      <CampusSheet campus={campus} />
      {canDelete && (
        <DeleteButton
          name={campus.name}
          description="The campus and its gates will no longer appear in Arrivee."
          mutationFn={() => deleteCampusMutationFn(campus.id)}
          onDeleted={() =>
            queryClient.invalidateQueries({ queryKey: ["campuses"] })
          }
        />
      )}
    </div>
  );
}
