import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { visitActionMutationFn } from "@/lib/api";
import type { VisitAction, VisitType } from "@/lib/types";

const NEXT_ACTIONS: Record<
  string,
  {
    action: VisitAction;
    label: string;
    variant: "default" | "outline" | "ghost";
  }[]
> = {
  pending: [
    { action: "approve", label: "Approve", variant: "outline" },
    { action: "cancel", label: "Cancel", variant: "ghost" },
  ],
  expected: [
    { action: "check_in", label: "Check in", variant: "default" },
    { action: "no_show", label: "Didn't come", variant: "outline" },
    { action: "cancel", label: "Cancel", variant: "ghost" },
  ],
  checked_in: [{ action: "check_out", label: "Check out", variant: "outline" }],
};

export default function VisitActions({
  visit,
}: {
  visit: Pick<VisitType, "id" | "status">;
}) {
  const { mutate, isPending, error } = useAdmissionMutation(
    (action: VisitAction) => visitActionMutationFn(visit.id, action),
  );

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-1">
        {NEXT_ACTIONS[visit.status]?.map(({ action, label, variant }) => (
          <Button
            key={action}
            size="sm"
            variant={variant}
            disabled={isPending}
            onClick={() => mutate(action)}
          >
            {label}
          </Button>
        ))}
      </div>
      {error && (
        <p
          role="alert"
          className="max-w-64 text-xs whitespace-normal text-destructive"
        >
          {error.message}
        </p>
      )}
    </div>
  );
}
