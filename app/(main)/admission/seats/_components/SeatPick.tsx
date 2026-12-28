import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useCampusHref } from "@/hooks/use-campus";
import type { SeatType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { joinText } from "../../_components/format";
import type { Selection } from "./SeatPanel";
import { getBucket } from "./figures";
import type { Desk } from "./seat-map";

export default function SeatPick({
  seat,
  desks,
  selection,
}: {
  seat: SeatType;
  desks: Desk[];
  selection: Selection;
}) {
  const getHref = useCampusHref();
  const child = seat.children.find(({ id }) => id === selection.child);
  const desk = desks.find((item) =>
    child ? item.child?.id === child.id : item.number === selection.desk,
  );

  return (
    <div role="status" className="flex flex-col gap-2 border-t pt-4">
      {child ? (
        <>
          <p className="card-label flex items-center gap-2">
            <span
              aria-hidden
              className={cn("size-3", getBucket(child.bucket).dot)}
            />
            {joinText(
              getBucket(child.bucket).label,
              desk ? `Seat ${desk.number}` : "No seat",
            )}
          </p>
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-lg font-bold tracking-tight">
              {child.name}
            </p>
            <Link
              href={getHref(`/admission/families/${child.family}`, {
                child: String(child.id),
              })}
              className={buttonVariants({ size: "sm" })}
            >
              Open family
            </Link>
          </div>
          <p>
            <span className="mr-4 text-xs font-semibold text-muted-foreground">
              Stage
            </span>
            <span className="text-sm font-semibold">{child.step}</span>
          </p>
        </>
      ) : desk ? (
        <>
          <p className="card-label">
            {joinText(
              desk.isFilled ? "Filled" : "Seat left",
              `Seat ${desk.number}`,
            )}
          </p>
          <p className="text-lg font-bold tracking-tight">
            {desk.isFilled ? "Seat not free" : "No family on this seat"}
          </p>
          {desk.isFilled && (
            <p className="text-muted-foreground">
              Counted from the figures entered above.
            </p>
          )}
        </>
      ) : (
        <p className="text-muted-foreground">
          Select a seat or a family to see the details.
        </p>
      )}
    </div>
  );
}
