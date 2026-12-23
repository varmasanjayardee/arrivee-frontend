import { Badge } from "@/components/ui/badge";
import type { ApplicationType } from "@/lib/types";

export const APPLICATION_STATUSES = [
  { value: "in_progress", label: "In progress", variant: "secondary" },
  { value: "offered", label: "Offered", variant: "highlight" },
  { value: "waitlisted", label: "Waiting list", variant: "warning" },
  { value: "not_offered", label: "Not offered", variant: "destructive" },
  { value: "accepted", label: "Accepted", variant: "success" },
  { value: "withdrawn", label: "Withdrawn", variant: "outline" },
  { value: "joined", label: "Joined", variant: "success" },
] as const;

export const getStatusVariant = (status: string) =>
  APPLICATION_STATUSES.find(({ value }) => value === status)?.variant ??
  "secondary";

export default function ApplicationStatus({
  application: { status, status_label },
}: {
  application: Pick<ApplicationType, "status" | "status_label">;
}) {
  return (
    <Badge variant={getStatusVariant(status)}>{status_label}</Badge>
  );
}
