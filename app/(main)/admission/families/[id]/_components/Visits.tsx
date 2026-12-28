import { Badge } from "@/components/ui/badge";
import type { ApplicationDetailType } from "@/lib/types";
import { formatDateTime } from "../../../_components/format";
import { VISIT_STATUSES } from "../../../visits/_components/status";

export default function Visits({
  visits,
}: Pick<ApplicationDetailType, "visits">) {
  return (
    <ul className="flex flex-col divide-y empty:hidden">
      {visits.map(({ id, expected_at, gate, pass_code, status }) => (
        <li
          key={id}
          className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
        >
          <div>
            <p className="font-semibold">{formatDateTime(expected_at)}</p>
            <p className="text-xs text-muted-foreground">
              {gate || "Any gate"}, pass {pass_code}
            </p>
          </div>
          <Badge variant={VISIT_STATUSES[status]?.variant ?? "secondary"}>
            {VISIT_STATUSES[status]?.label ?? status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
