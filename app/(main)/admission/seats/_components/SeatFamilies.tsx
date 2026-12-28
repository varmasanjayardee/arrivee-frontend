import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SeatBucket, SeatType } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { Selection } from "./SeatPanel";
import { getBucket } from "./figures";
import type { Desk } from "./seat-map";

// The furthest along first.
const ORDER: SeatBucket[] = [
  "paid",
  "accepted",
  "offers_open",
  "waitlisted",
  "visited",
  "applying",
  "rejected",
];

export default function SeatFamilies({
  ref,
  seat,
  desks,
  bucket,
  selection,
  onSelect,
  onShowAll,
}: {
  ref: Ref<HTMLElement>;
  seat: SeatType;
  desks: Desk[];
  bucket: SeatBucket | null;
  selection: Selection;
  onSelect: (selection: Selection) => void;
  onShowAll: () => void;
}) {
  const children = ORDER.filter((key) => !bucket || key === bucket).flatMap(
    (key) => seat.children.filter((child) => child.bucket === key),
  );

  return (
    <section ref={ref} className="flex flex-col gap-3">
      <div className="flex min-h-7 items-center gap-3">
        <h3 className="card-label">
          {bucket ? getBucket(bucket).label : "Families"} {children.length}
        </h3>
        {bucket && (
          <Button variant="outline" size="sm" onClick={onShowAll}>
            Show all {seat.children.length}
          </Button>
        )}
      </div>
      {children.length > 0 ? (
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="px-4">Child</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Stage</TableHead>
                <TableHead>Seat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {children.map((child) => (
                <TableRow
                  key={child.id}
                  onClick={() => onSelect({ child: child.id })}
                  className={cn(
                    "cursor-pointer",
                    child.id === selection.child &&
                      "bg-highlight-soft hover:bg-highlight-soft",
                  )}
                >
                  <TableCell className="px-4 whitespace-normal">
                    <button
                      type="button"
                      className="text-left text-sm font-semibold outline-none focus-visible:underline"
                    >
                      {child.name}
                    </button>
                  </TableCell>
                  <TableCell>
                    <span
                      aria-hidden
                      className={cn(
                        "mr-2 inline-block size-2.5",
                        getBucket(child.bucket).dot,
                      )}
                    />
                    {getBucket(child.bucket).label}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {child.step}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {desks.find((desk) => desk.child?.id === child.id)
                      ?.number ?? (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-muted-foreground">
          Families applying for {seat.grade_name} appear here, with their seat.
        </p>
      )}
    </section>
  );
}
