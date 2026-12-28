import type {
  SeatBucket,
  SeatFigure,
  SeatFiguresInput,
  SeatType,
} from "@/lib/types";
import { formatCount } from "../../_components/format";

// In the order of the sum. The signs match the backend's ArriveeSeat.FIGURES, so the drawer can add up while typing.
export const FIGURES: {
  key: SeatFigure;
  label: string;
  sign: 1 | -1;
  meaning: string;
}[] = [
  {
    key: "seats",
    label: "Room strength",
    sign: 1,
    meaning: "The seats the classroom holds.",
  },
  {
    key: "extra_seats",
    label: "Extra seats",
    sign: 1,
    meaning: "Seats added on top of the room strength.",
  },
  {
    key: "transfer_in",
    label: "Transfer from another campus",
    sign: -1,
    meaning: "Students joining from another campus. Each takes a seat.",
  },
  {
    key: "carry_forward",
    label: "Graduated from last year",
    sign: -1,
    meaning: "Students moving up from the class below. Each takes a seat.",
  },
  {
    key: "new_admission",
    label: "New admission",
    sign: -1,
    meaning: "New students given a seat. Typed here, not filled from Paid.",
  },
  {
    key: "withdrawal",
    label: "Withdrawal",
    sign: 1,
    meaning: "Students who left the class. Each frees a seat.",
  },
  {
    key: "transfer_out",
    label: "Transfer to another campus",
    sign: 1,
    meaning: "Students leaving for another campus. Each frees a seat.",
  },
];

export const BUCKETS: {
  key: SeatBucket;
  label: string;
  dot: string;
  meaning: string;
}[] = [
  {
    key: "applying",
    label: "Applied",
    dot: "rounded-full bg-muted-foreground",
    meaning: "Applying, and hasn't visited yet.",
  },
  {
    key: "visited",
    label: "Visited",
    dot: "rounded-full bg-chart-2",
    meaning: "Visited, and waiting for a decision.",
  },
  {
    key: "offers_open",
    label: "Offered",
    dot: "rounded-xs bg-chart-5",
    meaning: "An offer is out and the family hasn't answered.",
  },
  {
    key: "waitlisted",
    label: "Waiting list",
    dot: "rounded-full bg-warning",
    meaning: "On the waiting list.",
  },
  {
    key: "rejected",
    label: "Not offered",
    dot: "rounded-full bg-destructive",
    meaning: "The school didn't offer a place.",
  },
  {
    key: "accepted",
    label: "Accepted",
    dot: "rounded-xs bg-primary",
    meaning: "Accepted the offer. The admission fee isn't paid yet.",
  },
  {
    key: "paid",
    label: "Paid",
    dot: "rounded-xs bg-success",
    meaning:
      "The admission fee is paid. Add the child to New admission to take the seat.",
  },
];

export const getBucket = (key: SeatBucket) =>
  BUCKETS.find((bucket) => bucket.key === key)!;

export type SeatTotals = Record<SeatFigure | SeatBucket | "left", number>;

export const getSeatsLeft = (
  figures: Omit<SeatFiguresInput, "seats"> & { seats: number | null },
) =>
  FIGURES.reduce(
    (total, { key, sign }) => total + sign * (figures[key] ?? 0),
    0,
  );

export function getTotals(rows: SeatType[]) {
  const sum = (key: SeatFigure | SeatBucket) =>
    rows.reduce((total, row) => total + (row[key] ?? 0), 0);
  return Object.fromEntries([
    ...[...FIGURES, ...BUCKETS].map(({ key }) => [key, sum(key)]),
    ["left", rows.reduce((total, row) => total + getSeatsLeft(row), 0)],
  ]) as SeatTotals;
}

export type SeatNote = { text: string; className: string };

export function getNote(row: SeatType): SeatNote | null {
  const left = getSeatsLeft(row);
  const undecided = row.applying + row.visited;
  if (row.seats === null) {
    return {
      text: "Not set yet",
      className: "text-muted-foreground",
    };
  }
  if (left < 0) {
    return {
      text: `${-left} more than the seats in the class`,
      className: "text-destructive",
    };
  }
  if (left === 0 && row.seats + row.extra_seats > 0) {
    return undecided
      ? { text: `Full, ${undecided} still applying`, className: "text-warning" }
      : { text: "Full", className: "text-success" };
  }
  if (undecided > left) {
    return {
      text: `${undecided} still applying for ${formatCount(left, "seat")}`,
      className: "text-warning",
    };
  }
  return null;
}

export const formatFigure = (value: number) =>
  value < 0 ? `−${-value}` : String(value);

export function groupByCampus(rows: SeatType[]) {
  return [...Map.groupBy(rows, ({ campus }) => campus).values()].map(
    (campusRows) => ({
      id: campusRows[0].campus,
      name: campusRows[0].campus_name,
      rows: campusRows,
    }),
  );
}

export function getTitle(rows: SeatType[]) {
  const campuses = groupByCampus(rows);
  return campuses.length > 1 ? "All campuses" : campuses[0]?.name;
}

// The class to add seats to: one without any first.
export const getFirstClass = (rows: SeatType[]) =>
  rows.find(({ seats }) => seats === null) ?? rows[0];

export function getSummaryText(title: string, rows: SeatType[]) {
  const totals = getTotals(rows);
  const campuses = groupByCampus(rows);
  return [
    title,
    ...FIGURES.map(({ key, label }) => `${label}: ${totals[key]}`),
    `Seats left: ${formatFigure(totals.left)}`,
    ...BUCKETS.map(({ key, label }) => `${label}: ${totals[key]}`),
    ...(campuses.length > 1
      ? campuses.map((campus) => {
          const { seats, extra_seats, left } = getTotals(campus.rows);
          return `${campus.name}: ${formatCount(seats + extra_seats, "seat")}, ${formatFigure(left)} left`;
        })
      : []),
  ].join("\n");
}
