import { getInitials } from "@/app/(main)/_components/UserAvatar";
import { cn } from "@/lib/utils";
import type { Selection } from "./SeatPanel";
import { getBucket } from "./figures";
import type { Desk } from "./seat-map";

const STATES = {
  filled: { label: "Filled", color: "bg-input text-muted-foreground" },
  paid: { label: "Paid", color: "bg-success text-card" },
  accepted: {
    label: "Accepted",
    color: "bg-primary text-primary-foreground",
  },
  offers_open: { label: "Offered", color: "bg-chart-5 text-(--arv-deep)" },
  empty: {
    label: "Empty desks",
    color: "border-[1.5px] border-input bg-card text-muted-foreground",
  },
};

// The bar on a desk is its chair, on the side away from the middle of the U.
const CHAIRS = {
  left: "inset-y-[22%] left-0.5 w-0.5 sm:left-1 sm:w-[3px]",
  right: "inset-y-[22%] right-0.5 w-0.5 sm:right-1 sm:w-[3px]",
  back: "inset-x-[22%] bottom-0.5 h-0.5 sm:bottom-1 sm:h-[3px]",
};

const getState = ({ isFilled, child }: Desk) =>
  isFilled
    ? "filled"
    : child
      ? (child.bucket as "paid" | "accepted" | "offers_open")
      : "empty";

export default function Classroom({
  desks,
  selection,
  onSelect,
}: {
  desks: Desk[];
  selection: Selection;
  onSelect: (selection: Selection) => void;
}) {
  const columns = Math.max(0, ...desks.map(({ column }) => column));

  return (
    <>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[0.8125rem] font-semibold text-muted-foreground">
        {Object.entries(STATES).map(([state, { label, color }]) => (
          <li key={state} className="flex items-center gap-1.5">
            <span aria-hidden className={cn("size-3 rounded-xs", color)} />
            {label}
            <span className="font-bold text-foreground tabular-nums">
              {desks.filter((desk) => getState(desk) === state).length}
            </span>
          </li>
        ))}
      </ul>
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-2 rounded-3xl border-2 border-input bg-card px-3 pt-4 pb-5 sm:px-5 sm:pt-5 sm:pb-6">
        <span aria-hidden className="h-2.5 w-3/5 rounded-md bg-primary" />
        <p className="card-label mb-2">Board</p>
        {desks.length > 0 ? (
          <div
            className="grid w-full justify-center gap-1.5 sm:gap-2"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 2.875rem))`,
            }}
          >
            {desks.map((desk) => {
              const { number, row, column, side, child } = desk;
              const state = getState(desk);
              return (
                <button
                  key={number}
                  type="button"
                  aria-pressed={
                    child
                      ? child.id === selection.child
                      : number === selection.desk
                  }
                  aria-label={[
                    `Seat ${number}`,
                    child ? getBucket(child.bucket).label : STATES[state].label,
                    child?.name,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  onClick={() =>
                    onSelect(child ? { child: child.id } : { desk: number })
                  }
                  style={{ gridRow: row, gridColumn: column }}
                  className={cn(
                    "relative flex aspect-square items-center justify-center rounded-lg font-bold tabular-nums outline-offset-2 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-ring aria-pressed:z-10 aria-pressed:outline-2 aria-pressed:outline-foreground motion-reduce:transition-none",
                    columns > 8 ? "text-[0.65rem]" : "text-xs",
                    STATES[state].color,
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "absolute rounded-xs bg-current opacity-25",
                      CHAIRS[side],
                    )}
                  />
                  {child ? getInitials(child.name) : number}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="py-4 text-center text-muted-foreground">
            Enter room strength to draw the classroom
          </p>
        )}
      </div>
    </>
  );
}
