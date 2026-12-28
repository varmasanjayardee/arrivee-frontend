import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import type { SeatBucket } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BUCKETS, FIGURES, formatFigure, type SeatTotals } from "./figures";

function Line({
  label,
  value,
  isTotal,
}: {
  label: ReactNode;
  value: ReactNode;
  isTotal?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-h-11 items-center justify-between gap-4 border-b py-2 last:border-b-0",
        isTotal && "-mt-px border-t-2 border-t-foreground",
      )}
    >
      <dt className="flex items-center gap-2 text-[0.9375rem] font-semibold">
        {label}
      </dt>
      <dd
        className={cn(
          "font-bold tabular-nums",
          isTotal ? "text-2xl" : "text-lg",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

const Sign = ({ children }: { children?: ReactNode }) => (
  <span aria-hidden className="w-3 text-center text-muted-foreground">
    {children}
  </span>
);

export function SeatTally({ totals }: { totals: SeatTotals }) {
  return (
    <dl>
      {FIGURES.map(({ key, label, sign }, index) => (
        <Line
          key={key}
          label={
            <>
              <Sign>{index > 0 && (sign > 0 ? "+" : "−")}</Sign>
              {label}
            </>
          }
          value={totals[key]}
        />
      ))}
      <Line
        isTotal
        label={
          <>
            <Sign>=</Sign>
            Seats left
          </>
        }
        value={
          <span className={cn(totals.left < 0 && "text-destructive")}>
            {formatFigure(totals.left)}
          </span>
        }
      />
    </dl>
  );
}

export function ApplicationTally({
  totals,
  picked,
  onPick,
}: {
  totals: SeatTotals;
  picked?: SeatBucket | null;
  onPick: (bucket: SeatBucket) => void;
}) {
  return (
    <dl>
      {BUCKETS.map(({ key, label, dot }) => (
        <Line
          key={key}
          label={
            <>
              <span aria-hidden className={cn("size-3", dot)} />
              {label}
            </>
          }
          value={
            totals[key] > 0 ? (
              <button
                type="button"
                aria-label={`${totals[key]} ${label}, see the students`}
                aria-pressed={picked === undefined ? undefined : picked === key}
                onClick={() => onPick(key)}
                className="-mr-1.5 flex items-center rounded-lg pl-1.5 underline decoration-border underline-offset-4 outline-none hover:bg-secondary focus-visible:decoration-current aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:no-underline"
              >
                {totals[key]}
                <ChevronRight
                  className={cn(
                    "size-4 opacity-60",
                    picked === key && "rotate-90",
                  )}
                />
              </button>
            ) : (
              0
            )
          }
        />
      ))}
      <Line
        isTotal
        label="Applications"
        value={BUCKETS.reduce((total, { key }) => total + totals[key], 0)}
      />
    </dl>
  );
}
