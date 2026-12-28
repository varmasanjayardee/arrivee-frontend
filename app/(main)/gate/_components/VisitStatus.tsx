import { Badge } from "@/components/ui/badge";
import type { DeskVisitType } from "@/lib/types";
import { VISIT_STATUSES } from "../../admission/visits/_components/status";

export default function VisitStatus({ visit }: { visit: DeskVisitType }) {
  return (
    <Badge variant={VISIT_STATUSES[visit.status]?.variant ?? "secondary"}>
      {visit.status_label}
    </Badge>
  );
}
