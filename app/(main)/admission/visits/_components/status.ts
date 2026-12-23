type VisitStatus = {
  label: string;
  variant:
    | "success"
    | "warning"
    | "highlight"
    | "secondary"
    | "destructive"
    | "outline";
};

export const VISIT_STATUSES: Record<string, VisitStatus | undefined> = {
  pending: { label: "Waiting for approval", variant: "warning" },
  expected: { label: "Expected", variant: "highlight" },
  checked_in: { label: "On campus", variant: "success" },
  checked_out: { label: "Came and left", variant: "secondary" },
  no_show: { label: "Didn't come", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "outline" },
  rejected: { label: "Turned away", variant: "destructive" },
};
