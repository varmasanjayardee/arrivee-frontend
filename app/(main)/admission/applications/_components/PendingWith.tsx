import { Badge } from "@/components/ui/badge";
import { useJourneyStages } from "@/hooks/use-journey-stages";
import type { ApplicationType } from "@/lib/types";

const CLOSED_STATUSES = ["not_offered", "withdrawn", "joined"];

export default function PendingWith({
  application: { status, current_step, receipt_pending },
}: {
  application: Pick<
    ApplicationType,
    "status" | "current_step" | "receipt_pending"
  >;
}) {
  const { data } = useJourneyStages();
  const step = data
    ?.flatMap(({ steps }) => steps)
    .find(({ id }) => id === current_step);

  if (CLOSED_STATUSES.includes(status) || (!step && !receipt_pending)) {
    return <span className="text-muted-foreground">–</span>;
  }
  const isSchool = receipt_pending || step?.owner !== "family";
  return (
    <Badge variant={isSchool ? "warning" : "secondary"}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {isSchool ? "School" : "Parent"}
    </Badge>
  );
}
