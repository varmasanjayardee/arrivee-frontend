import Link from "next/link";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import type { DeskVisitType } from "@/lib/types";
import { formatClock, formatDate } from "../../admission/_components/format";
import ReceptionActions from "../../reception/_components/ReceptionActions";
import TimeChip from "../../reception/_components/TimeChip";
import WatchFlag from "../../reception/_components/WatchFlag";
import VisitorActions from "./VisitorActions";
import VisitStatus from "./VisitStatus";
import { getVisitReason } from "./visit";

export default function VisitRows({
  visits,
  hasActions = false,
  getNote = getVisitReason,
}: {
  visits: DeskVisitType[];
  hasActions?: boolean;
  getNote?: (visit: DeskVisitType) => string;
}) {
  const area = useDeskArea();

  return (
    <ul className="-mx-3 flex flex-col">
      {visits.map((visit) => (
        <li
          key={visit.id}
          className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted"
        >
          <Link
            href={`/${area}/visitors/${visit.id}`}
            className="group flex min-w-60 flex-1 flex-wrap items-center gap-x-4 gap-y-1 outline-none"
          >
            <span className="w-16 shrink-0 text-sm font-semibold tabular-nums">
              {formatClock(visit.expected_at)}
              {formatDate(visit.expected_at) !== formatDate(new Date()) && (
                <span className="block text-xs font-normal text-muted-foreground">
                  {formatDate(visit.expected_at, {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              )}
            </span>
            <span className="min-w-32 flex-1">
              <span className="block text-sm font-semibold group-focus-visible:underline">
                {visit.name}
              </span>
              <span className="block text-xs text-muted-foreground">
                {getNote(visit)}
              </span>
            </span>
            <span className="flex flex-wrap gap-1.5">
              {area === "reception" && (
                <>
                  <WatchFlag reason={visit.watch} />
                  <TimeChip visit={visit} />
                </>
              )}
              <VisitStatus visit={visit} />
            </span>
          </Link>
          {hasActions && (
            <div className="flex flex-wrap items-center gap-1.5">
              <VisitorActions visit={visit} />
              {area === "reception" && <ReceptionActions visit={visit} />}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
