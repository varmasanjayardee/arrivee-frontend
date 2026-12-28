import { useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { createSeatMutationFn, updateSeatMutationFn } from "@/lib/api";
import type {
  SeatBucket,
  SeatFigure,
  SeatFiguresInput,
  SeatType,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import Section from "../../_components/Section";
import Classroom from "./Classroom";
import FigureInput from "./FigureInput";
import SeatFamilies from "./SeatFamilies";
import SeatPick from "./SeatPick";
import { ApplicationTally, SeatTally } from "./Tally";
import { FIGURES, getNote, getTotals } from "./figures";
import { getDesks } from "./seat-map";

const MAX_FIGURE = 999;

const figure = z.coerce.number<string>().int().min(0).max(MAX_FIGURE);

const seatSchema = z.object({
  seats: z.string().min(1, "Enter room strength first").pipe(figure),
  extra_seats: figure,
  transfer_in: figure,
  carry_forward: figure,
  new_admission: figure,
  withdrawal: figure,
  transfer_out: figure,
});

const getValues = (seat: SeatType) =>
  Object.fromEntries(
    FIGURES.map(({ key }) => [
      key,
      String(key === "seats" ? (seat.seats ?? "") : seat[key] || ""),
    ]),
  ) as Record<SeatFigure, string>;

// A desk without a child is picked by its number, a child by its application.
export type Selection = { desk?: number; child?: number };

export default function SeatPanel({ seat }: { seat: SeatType }) {
  const { id, campus, academic_year, grade } = seat;
  const familiesRef = useRef<HTMLElement>(null);
  const [values, setValues] = useState(() => getValues(seat));
  const [formError, setFormError] = useState("");
  const [selection, setSelection] = useState<Selection>({});
  const [bucket, setBucket] = useState<SeatBucket | null>(null);
  const { mutate, reset, isPending, isSuccess, error } = useAdmissionMutation(
    (data: SeatFiguresInput) =>
      id
        ? updateSeatMutationFn(id, data)
        : createSeatMutationFn({ campus, academic_year, grade, ...data }),
  );
  // The sum and the classroom follow what is typed, before it is saved.
  const draft: SeatType = {
    ...seat,
    ...(Object.fromEntries(
      FIGURES.map(({ key }) => [key, Number(values[key])]),
    ) as SeatFiguresInput),
    ...(!values.seats && { seats: null }),
  };
  const isDirty = FIGURES.some(({ key }) => draft[key] !== seat[key]);
  const totals = getTotals([draft]);
  const note = getNote(draft);
  const desks = getDesks(draft);
  const errorMessage = formError || error?.message;

  function setValue(key: SeatFigure, value: string) {
    setFormError("");
    reset();
    setValues({ ...values, [key]: value });
  }

  function handleUndo() {
    setFormError("");
    reset();
    setValues(getValues(seat));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = seatSchema.safeParse(values);
    if (result.success) mutate(result.data);
    else setFormError(result.error.issues[0].message);
  }

  function handleBucket(next: SeatBucket) {
    setBucket(next === bucket ? null : next);
    familiesRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(17.5rem,22.5rem)]">
        <div className="flex min-w-0 flex-col gap-4 rounded-xl border bg-muted/40 p-3 sm:p-4">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="flex flex-col gap-3"
          >
            <div className="grid gap-2.5 sm:grid-cols-3">
              {FIGURES.map(({ key, label }) => (
                <FigureInput
                  key={key}
                  id={key}
                  label={label}
                  value={values[key]}
                  max={MAX_FIGURE}
                  isInvalid={key === "seats" && !!formError}
                  onChange={(value) => setValue(key, value)}
                />
              ))}
            </div>
            <div className="flex min-h-9 flex-wrap items-center gap-2">
              <p
                role={errorMessage ? "alert" : "status"}
                className={cn(
                  "mr-auto font-semibold",
                  errorMessage ? "text-destructive" : note?.className,
                )}
              >
                {errorMessage ||
                  (isSuccess && !isDirty && (
                    <span className="text-success">Saved</span>
                  )) ||
                  note?.text}
              </p>
              {isDirty && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  onClick={handleUndo}
                >
                  Undo
                </Button>
              )}
              <Button type="submit" disabled={!isDirty || isPending}>
                {isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
          <Classroom
            desks={desks}
            selection={selection}
            onSelect={setSelection}
          />
          <SeatPick seat={seat} desks={desks} selection={selection} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Section title="Seats">
            <SeatTally totals={totals} />
          </Section>
          <Section title="Applications">
            <ApplicationTally
              totals={totals}
              picked={bucket}
              onPick={handleBucket}
            />
          </Section>
        </div>
      </div>
      <SeatFamilies
        ref={familiesRef}
        seat={seat}
        desks={desks}
        bucket={bucket}
        selection={selection}
        onSelect={setSelection}
        onShowAll={() => setBucket(null)}
      />
    </>
  );
}
