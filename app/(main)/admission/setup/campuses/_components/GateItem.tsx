import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteGateMutationFn } from "@/lib/api";
import type { GateType } from "@/lib/types";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import GateForm from "./GateForm";

export default function GateItem({
  gate,
  canDelete,
}: {
  gate: GateType;
  canDelete: boolean;
}) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <li className="flex min-h-12 items-center gap-2 py-1">
      {isEditing ? (
        <GateForm
          campusId={gate.campus}
          gate={gate}
          onClose={() => setIsEditing(false)}
        />
      ) : (
        <>
          <span className="min-w-0 flex-1 text-sm break-words">
            {gate.name}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Rename ${gate.name}`}
            onClick={() => setIsEditing(true)}
          >
            <Pencil />
          </Button>
          {canDelete && (
            <DeleteButton
              name={gate.name}
              description="Its guards, visits and slots will move to another gate of this campus."
              mutationFn={() => deleteGateMutationFn(gate.id)}
              onDeleted={() =>
                queryClient.invalidateQueries({ queryKey: ["gates"] })
              }
            />
          )}
        </>
      )}
    </li>
  );
}
