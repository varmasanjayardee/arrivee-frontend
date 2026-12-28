import FormField from "@/app/(main)/_components/FormField";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import type { SeatType } from "@/lib/types";
import { joinText } from "../../_components/format";
import SeatPanel from "./SeatPanel";
import { getFirstClass, groupByCampus } from "./figures";

function ClassPicker({
  seat,
  rows,
  onPick,
}: {
  seat: SeatType;
  rows: SeatType[];
  onPick: (grade: number) => void;
}) {
  const campuses = groupByCampus(rows);

  return (
    <div className="grid gap-x-4 sm:grid-cols-2">
      {campuses.length > 1 && (
        <FormField id="seat-campus" label="Campus">
          <OptionSelect
            id="seat-campus"
            defaultValue={String(seat.campus)}
            options={campuses.map(({ id, name }) => ({
              value: String(id),
              label: name,
            }))}
            onChange={(id) =>
              onPick(
                getFirstClass(
                  rows.filter(({ campus }) => String(campus) === id),
                ).grade,
              )
            }
          />
        </FormField>
      )}
      <FormField id="seat-class" label="Class">
        <OptionSelect
          key={seat.campus}
          id="seat-class"
          defaultValue={String(seat.grade)}
          options={rows
            .filter(({ campus }) => campus === seat.campus)
            .map(({ grade, grade_name, seats }) => ({
              value: String(grade),
              label:
                seats === null
                  ? grade_name
                  : `${grade_name} (${seats} seats set)`,
            }))}
          onChange={(grade) => onPick(Number(grade))}
        />
      </FormField>
    </div>
  );
}

export default function SeatDrawer({
  grade,
  isAdding,
  isOpen,
  rows,
  year,
  onPick,
  onClose,
}: {
  grade: number;
  isAdding: boolean;
  isOpen: boolean;
  rows: SeatType[];
  year: string;
  onPick: (grade: number) => void;
  onClose: () => void;
}) {
  const seat = rows.find((row) => row.grade === grade);

  return (
    <Sheet open={isOpen && !!seat} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="data-[side=right]:w-full data-[side=right]:sm:max-w-5xl">
        {seat && (
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
            <div>
              <SheetDescription className="card-label text-xs">
                {joinText(seat.campus_name, year)}
              </SheetDescription>
              <SheetTitle className="text-3xl font-bold tracking-tight md:text-4xl">
                {seat.grade_name}
              </SheetTitle>
            </div>
            {isAdding && (
              <ClassPicker seat={seat} rows={rows} onPick={onPick} />
            )}
            <SeatPanel key={seat.grade} seat={seat} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
