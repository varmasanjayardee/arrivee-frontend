import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createVisitSlotsMutationFn,
  updateVisitSlotMutationFn,
} from "@/lib/api";
import type { VisitSlotBulkInput, VisitSlotType } from "@/lib/types";
import GateSelect from "../../_components/GateSelect";
import { STAGES } from "../../grades/_components/stages";
import HostsField from "./HostsField";
import PickList from "./PickList";
import { formatDay, formatTime } from "./time";

const STAGE_OPTIONS = [{ value: "", label: "Every stage" }, ...STAGES];

const getToday = () => new Date().toLocaleDateString("en-CA");

const wholeNumber = (min: number, max: number) =>
  z.coerce
    .number<string>()
    .int("Enter a whole number")
    .min(min, `Enter ${min} or more`)
    .max(max, `Enter ${max} or less`);

const getSlotSchema = (booked: number) =>
  z.object({
    campus: z.string().min(1, "Choose a campus").transform(Number),
    gate: z.string().min(1, "Choose a gate").transform(Number),
    dates: z
      .array(
        z.string().refine((date) => date >= getToday(), {
          error: "Choose today or later dates",
        }),
      )
      .min(1, "Add at least one date")
      .max(92, "Add 92 dates or fewer"),
    times: z
      .array(z.string())
      .min(1, "Add at least one time")
      .max(24, "Add 24 times or fewer"),
    duration_minutes: wholeNumber(5, 480),
    capacity: wholeNumber(1, 500).refine((capacity) => capacity >= booked, {
      error: `${booked} already booked, so it can't be lower`,
    }),
    stage: z.string(),
    hosts: z.array(z.coerce.number<string>()),
  });

type FieldErrors = Partial<Record<keyof VisitSlotBulkInput, string[]>>;

export default function VisitSlotForm({
  slot,
  onSaved,
}: {
  slot?: VisitSlotType;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [campusId, setCampusId] = useState(slot ? String(slot.campus) : "");
  const { mutate, data, isPending, error } = useMutation({
    mutationFn: async ({ dates, times, ...values }: VisitSlotBulkInput) => {
      if (!slot) return createVisitSlotsMutationFn({ dates, times, ...values });
      await updateVisitSlotMutationFn(slot.id, {
        ...values,
        date: dates[0],
        start_time: times[0],
      });
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["visit-slots"] });
      if (!result?.skipped) onSaved();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const getValues = (name: string) => [
      ...new Set(formData.getAll(name).filter(Boolean)),
    ];
    const result = getSlotSchema(slot?.booked ?? 0).safeParse({
      ...Object.fromEntries(formData),
      campus: campusId,
      dates: getValues("dates"),
      times: getValues("times"),
      hosts: getValues("hosts"),
    });
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  function renderInput(
    name: "dates" | "times" | "duration_minutes" | "capacity",
    label: string,
    type: "date" | "time" | "number",
    defaultValue?: string | number,
  ) {
    return (
      <FormField id={name} label={label} error={errors[name]?.[0]}>
        <Input
          id={name}
          name={name}
          type={type}
          defaultValue={defaultValue}
          aria-invalid={!!errors[name]}
          aria-describedby={`${name}-error`}
        />
      </FormField>
    );
  }

  if (data?.skipped) {
    return (
      <div className="flex flex-col items-start gap-4 px-4">
        <p role="status">
          {data.created} added. {data.skipped} skipped, because that gate
          already has a slot at the same time.
        </p>
        <Button onClick={onSaved}>Done</Button>
      </div>
    );
  }

  return (
    <>
      <form
        id="visit-slot-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        {!slot && (
          <FormField id="campus" label="Campus" error={errors.campus?.[0]}>
            <CampusSelect
              id="campus"
              name="campus"
              defaultLabel="Choose a campus"
              isInvalid={!!errors.campus}
              onChange={setCampusId}
            />
          </FormField>
        )}
        <FormField id="gate" label="Gate" error={errors.gate?.[0]}>
          <GateSelect
            key={campusId}
            campusId={campusId}
            defaultValue={slot && String(slot.gate)}
            defaultLabel={slot?.gate_name ?? "Choose a gate"}
            isInvalid={!!errors.gate}
          />
        </FormField>
        {slot ? (
          <div className="grid grid-cols-2 gap-3">
            {renderInput("dates", "Date", "date", slot.date)}
            {renderInput(
              "times",
              "Start time",
              "time",
              slot.start_time.slice(0, 5),
            )}
          </div>
        ) : (
          <>
            <PickList
              name="dates"
              label="Dates"
              type="date"
              min={getToday()}
              error={errors.dates?.[0]}
              formatValue={formatDay}
            />
            <PickList
              name="times"
              label="Start times, used on every date"
              type="time"
              error={errors.times?.[0]}
              formatValue={(time) => formatTime(time)}
            />
          </>
        )}
        <div className="grid grid-cols-2 gap-3">
          {renderInput(
            "duration_minutes",
            "Minutes per visit",
            "number",
            slot?.duration_minutes ?? 45,
          )}
          {renderInput(
            "capacity",
            "Families per slot",
            "number",
            slot?.capacity ?? 4,
          )}
        </div>
        <FormField id="stage" label="Open to">
          <OptionSelect
            id="stage"
            name="stage"
            defaultValue={slot?.stage}
            options={STAGE_OPTIONS}
          />
        </FormField>
        <HostsField
          key={`hosts-${campusId}`}
          campusId={campusId}
          defaultHosts={slot?.hosts ?? []}
        />
      </form>
      <FormFooter
        formId="visit-slot-form"
        error={error}
        isPending={isPending}
      />
    </>
  );
}
