import type { SeatBucket, SeatChildType, SeatType } from "@/lib/types";
import { getSeatsLeft } from "./figures";

type Position = {
  row: number;
  column: number;
  side: "left" | "right" | "back";
};

export type Desk = Position & {
  number: number;
  isFilled: boolean;
  child?: SeatChildType;
};

const ROW_LENGTH = 10;
const MAX_ROWS = 40;
const SEATED: SeatBucket[] = ["paid", "accepted", "offers_open"];

// One U of desks, from the front left, along the back, to the front right.
function getRing(columns: number, rows: number, ring: number) {
  const width = columns - 4 * ring;
  const depth = rows - 2 * ring;
  if (width < 3 || depth < 2) return null;
  const first = 2 * ring + 1;
  const last = first + width - 1;
  const side = Array.from({ length: depth }, (_, index) => index + 1);
  return [
    ...side.map((row) => ({
      row,
      column: first,
      side: row === depth ? ("back" as const) : ("left" as const),
    })),
    ...Array.from({ length: width - 2 }, (_, index) => ({
      row: depth,
      column: first + 1 + index,
      side: "back" as const,
    })),
    ...side.toReversed().map((row) => ({
      row,
      column: last,
      side: row === depth ? ("back" as const) : ("right" as const),
    })),
  ];
}

// The classroom as a U, with a second or third U inside it for a bigger class.
function getPositions(count: number): Position[] {
  const rings = count <= 26 ? 1 : count <= 44 ? 2 : 3;
  const maxColumns = rings === 3 ? 14 : 10;
  let best: { score: number; positions: Position[] } | undefined;
  for (let columns = 3; columns <= maxColumns; columns++) {
    for (let rows = 2; rows <= MAX_ROWS; rows++) {
      const parts = Array.from({ length: rings }, (_, ring) =>
        getRing(columns, rows, ring),
      );
      if (parts.includes(null)) continue;
      const positions = parts.flatMap((part) => part ?? []);
      const spare = positions.length - count;
      if (spare < 0 || spare > 2) continue;
      const score = Math.abs(rows - 0.7 * columns) + spare * 1.5;
      if (!best || score < best.score) best = { score, positions };
    }
  }
  // ponytail: a class too small or too big for a U gets plain rows
  return (
    best?.positions.slice(0, count) ??
    Array.from({ length: count }, (_, index) => ({
      row: Math.floor(index / ROW_LENGTH) + 1,
      column: (index % ROW_LENGTH) + 1,
      side: "back" as const,
    }))
  );
}

// Spreads the named children over the free desks, the same way every time.
function getOrder(text: string) {
  let hash = 2166136261;
  for (const letter of text) {
    hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

// Filled desks come first; paid, accepted and offered children sit on the others.
export function getDesks(row: SeatType): Desk[] {
  const capacity = (row.seats ?? 0) + row.extra_seats;
  // Paid children are new admissions with a name, so they get a desk of their own.
  const filled =
    capacity - getSeatsLeft(row) - Math.min(row.new_admission, row.paid);
  const freeNumbers = Array.from({ length: capacity }, (_, index) => index + 1)
    .slice(Math.max(0, filled))
    .sort(
      (a, b) => getOrder(`${row.grade}|${a}`) - getOrder(`${row.grade}|${b}`),
    );
  const childByNumber = new Map(
    SEATED.flatMap((bucket) =>
      row.children.filter((child) => child.bucket === bucket),
    ).map((child, index) => [freeNumbers[index], child]),
  );
  return getPositions(capacity).map((position, index) => ({
    ...position,
    number: index + 1,
    isFilled: index < filled,
    child: childByNumber.get(index + 1),
  }));
}
