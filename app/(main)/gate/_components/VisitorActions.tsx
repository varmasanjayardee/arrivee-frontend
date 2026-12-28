import { Check, LogIn, LogOut, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { deskVisitActionMutationFn } from "@/lib/api";
import type { DeskVisitType, VisitAction } from "@/lib/types";

type NextAction = {
  action: VisitAction;
  label: string;
  icon?: LucideIcon;
  variant: "default" | "outline" | "ghost";
  isReceptionOnly?: boolean;
};

const CANCEL: NextAction = {
  action: "cancel",
  label: "Cancel",
  variant: "ghost",
  isReceptionOnly: true,
};

const NEXT_ACTIONS: Record<string, NextAction[] | undefined> = {
  pending: [
    {
      action: "approve",
      label: "Approve",
      icon: Check,
      variant: "default",
      isReceptionOnly: true,
    },
    {
      action: "reject",
      label: "Turn away",
      variant: "outline",
      isReceptionOnly: true,
    },
    CANCEL,
  ],
  expected: [
    { action: "check_in", label: "Check in", icon: LogIn, variant: "default" },
    {
      action: "no_show",
      label: "Didn't come",
      variant: "outline",
      isReceptionOnly: true,
    },
    CANCEL,
  ],
  checked_in: [
    {
      action: "check_out",
      label: "Check out",
      icon: LogOut,
      variant: "default",
    },
  ],
};

export default function VisitorActions({ visit }: { visit: DeskVisitType }) {
  const area = useDeskArea();
  const { mutate, isPending, error } = useAdmissionMutation(
    (action: VisitAction) => deskVisitActionMutationFn(area, visit.id, action),
  );
  const actions = NEXT_ACTIONS[visit.status]?.filter(
    ({ isReceptionOnly }) => area === "reception" || !isReceptionOnly,
  );

  if (area === "gate" && visit.status === "pending") {
    return (
      <p className="text-xs text-muted-foreground">
        Waiting for reception to approve
      </p>
    );
  }
  return (
    <>
      {actions?.map(({ action, label, icon: Icon, variant }) => (
        <Button
          key={action}
          size="sm"
          variant={variant}
          disabled={isPending}
          onClick={() => mutate(action)}
        >
          {Icon && <Icon />}
          {label}
        </Button>
      ))}
      {error && (
        <p role="alert" className="w-full text-xs text-destructive">
          {error.message}
        </p>
      )}
    </>
  );
}
