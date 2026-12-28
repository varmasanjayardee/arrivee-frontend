import { Badge } from "@/components/ui/badge";
import { useNow } from "@/hooks/use-now";
import type { DeskVisitType } from "@/lib/types";
import {
  formatMinutes,
  getMinutesSince,
  LONG_STAY_MINUTES,
  LONG_WAIT_MINUTES,
} from "../../gate/_components/visit";

export default function TimeChip({ visit }: { visit: DeskVisitType }) {
  const now = useNow();

  if (visit.status !== "checked_in") return null;
  const minutes = getMinutesSince(visit.checked_in_at, now);
  if (minutes >= LONG_STAY_MINUTES) {
    return (
      <Badge variant="destructive">Here for {formatMinutes(minutes)}</Badge>
    );
  }
  if (visit.met_at) return <Badge variant="secondary">With host</Badge>;
  return (
    <Badge variant={minutes >= LONG_WAIT_MINUTES ? "warning" : "secondary"}>
      Waiting {formatMinutes(minutes)}
    </Badge>
  );
}
