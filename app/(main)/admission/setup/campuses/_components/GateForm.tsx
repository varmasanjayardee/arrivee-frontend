import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createGateMutationFn, updateGateMutationFn } from "@/lib/api";
import type { GateType } from "@/lib/types";

export default function GateForm({
  campusId,
  gate,
  onClose,
}: {
  campusId: number;
  gate?: GateType;
  onClose?: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(gate?.name ?? "");
  const { mutate, isPending, error } = useMutation({
    mutationFn: (value: string) =>
      gate
        ? updateGateMutationFn(gate.id, value)
        : createGateMutationFn(campusId, value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["gates"] });
      setName("");
      onClose?.();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutate(name.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex-1">
      <div className="flex gap-2">
        <Input
          aria-label={gate ? `New name for ${gate.name}` : "New gate name"}
          placeholder="Gate name"
          maxLength={100}
          autoFocus={!!gate}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Button
          type="submit"
          variant="outline"
          disabled={isPending || !name.trim()}
        >
          {gate ? "Save" : "Add gate"}
        </Button>
        {onClose && (
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-sm text-destructive">
          {error.message}
        </p>
      )}
    </form>
  );
}
