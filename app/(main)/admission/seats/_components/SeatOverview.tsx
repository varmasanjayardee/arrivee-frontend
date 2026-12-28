import { useState } from "react";
import type { SeatBucket, SeatType } from "@/lib/types";
import Section from "../../_components/Section";
import { ApplicationTally, SeatTally } from "./Tally";
import SeatTable from "./SeatTable";
import Students from "./Students";
import { getNote, getTitle, getTotals, groupByCampus } from "./figures";

export type StudentPick = {
  title: string;
  bucket: SeatBucket;
  rows: SeatType[];
};

export default function SeatOverview({
  rows,
  year,
  onOpen,
}: {
  rows: SeatType[];
  year: string;
  onOpen: (grade: number) => void;
}) {
  const [picked, setPicked] = useState<StudentPick | null>(null);
  const campuses = groupByCampus(rows);
  const totals = getTotals(rows);
  const title = getTitle(rows) ?? "";

  if (rows.length === 0) {
    return (
      <p className="rounded-xl border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
        No classes for {year} here. Seats need the campus to have this academic
        year and its grades.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid max-w-4xl items-start gap-4 lg:grid-cols-2">
        <Section title="Seats">
          <SeatTally totals={totals} />
        </Section>
        <Section title={`Applications, ${year}`}>
          <ApplicationTally
            totals={totals}
            onPick={(bucket) => setPicked({ title, bucket, rows })}
          />
        </Section>
      </div>
      {campuses.length > 1 && (
        <SeatTable
          title="By campus"
          firstColumn="Campus"
          onPick={setPicked}
          lines={campuses.map((campus) => ({
            key: campus.id,
            name: campus.name,
            rows: campus.rows,
          }))}
        />
      )}
      {campuses.map((campus) => (
        <SeatTable
          key={campus.id}
          title={campus.name}
          firstColumn="Class"
          onPick={setPicked}
          onOpen={onOpen}
          lines={campus.rows.map((row) => ({
            key: row.grade,
            name: row.grade_name,
            rows: [row],
            note: getNote(row),
            seat: row,
          }))}
        />
      ))}
      <p className="border-t pt-4 text-xs text-muted-foreground">
        The seat figures are entered in each class&apos;s panel. The student
        counts come from the applications.
      </p>
      <Students picked={picked} year={year} onClose={() => setPicked(null)} />
    </div>
  );
}
