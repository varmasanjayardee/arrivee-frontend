import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SeatType } from "@/lib/types";
import { cn } from "@/lib/utils";
import SeatActions from "./SeatActions";
import type { StudentPick } from "./SeatOverview";
import {
  BUCKETS,
  FIGURES,
  formatFigure,
  getTotals,
  type SeatNote,
} from "./figures";

type Line = {
  key: number;
  name: string;
  rows: SeatType[];
  note?: SeatNote | null;
  seat?: SeatType;
};

const numberHead = "min-w-24 py-2 text-right whitespace-normal";

function NumberCells({
  name,
  rows,
  onPick,
}: {
  name: string;
  rows: SeatType[];
  onPick: (pick: StudentPick) => void;
}) {
  const totals = getTotals(rows);

  return (
    <>
      {FIGURES.map(({ key }) => (
        <TableCell
          key={key}
          className={cn(
            "text-right text-sm font-semibold tabular-nums",
            !totals[key] && "text-muted-foreground",
          )}
        >
          {totals[key]}
        </TableCell>
      ))}
      <TableCell
        className={cn(
          "bg-muted/50 text-right text-sm font-semibold tabular-nums",
          totals.left < 0 && "text-destructive",
        )}
      >
        {formatFigure(totals.left)}
      </TableCell>
      {BUCKETS.map(({ key, label }) => (
        <TableCell
          key={key}
          className={cn(
            "text-right text-sm font-semibold tabular-nums",
            !totals[key] && "text-muted-foreground",
          )}
        >
          {totals[key] > 0 ? (
            <button
              type="button"
              aria-label={`${totals[key]} ${label}, ${name}, see the students`}
              onClick={() => onPick({ title: name, bucket: key, rows })}
              className="px-1 underline decoration-border underline-offset-4 outline-none hover:decoration-current focus-visible:decoration-current"
            >
              {totals[key]}
            </button>
          ) : (
            0
          )}
        </TableCell>
      ))}
    </>
  );
}

export default function SeatTable({
  title,
  firstColumn,
  lines,
  onPick,
  onOpen,
}: {
  title: string;
  firstColumn: string;
  lines: Line[];
  onPick: (pick: StudentPick) => void;
  onOpen?: (grade: number) => void;
}) {
  const hasSeats = lines.some(({ seat }) => seat);

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="card-label">{title}</h2>
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="sticky left-0 z-10 bg-secondary px-3">
                {firstColumn}
              </TableHead>
              {FIGURES.map(({ key, label }) => (
                <TableHead key={key} className={numberHead}>
                  {label}
                </TableHead>
              ))}
              <TableHead className={cn(numberHead, "bg-muted/50")}>
                Seats left
              </TableHead>
              {BUCKETS.map(({ key, label, dot }) => (
                <TableHead key={key} className={numberHead}>
                  <span
                    aria-hidden
                    className={cn("mr-1.5 inline-block size-2.5", dot)}
                  />
                  {label}
                </TableHead>
              ))}
              {hasSeats && (
                <TableHead className="sticky right-0 bg-secondary">
                  <span className="sr-only">Actions</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map(({ key, name, rows, note, seat }) => (
              <TableRow key={key}>
                <TableCell className="sticky left-0 z-10 max-w-44 min-w-32 bg-card px-3 whitespace-normal">
                  {seat ? (
                    <button
                      type="button"
                      onClick={() => onOpen?.(key)}
                      className="text-sm font-semibold underline decoration-border underline-offset-4 outline-none hover:decoration-current focus-visible:decoration-current"
                    >
                      {name}
                    </button>
                  ) : (
                    <p className="text-sm font-semibold">{name}</p>
                  )}
                  {note && (
                    <p className={cn("text-xs", note.className)}>{note.text}</p>
                  )}
                </TableCell>
                <NumberCells name={name} rows={rows} onPick={onPick} />
                {seat && (
                  <TableCell className="sticky right-0 bg-card">
                    <SeatActions seat={seat} onOpen={() => onOpen?.(key)} />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter className="border-t-2 border-foreground">
            <TableRow>
              <TableCell className="sticky left-0 z-10 bg-secondary px-3 text-sm font-semibold">
                Total
              </TableCell>
              <NumberCells
                name={title}
                rows={lines.flatMap(({ rows }) => rows)}
                onPick={onPick}
              />
              {hasSeats && <TableCell />}
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </section>
  );
}
