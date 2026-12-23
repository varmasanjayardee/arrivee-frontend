import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Input } from "@/components/ui/input";
import {
  createAcademicYearMutationFn,
  updateAcademicYearMutationFn,
} from "@/lib/api";
import type { AcademicYearInput, AcademicYearType } from "@/lib/types";

const academicYearSchema = z
  .object({
    campus: z.string().min(1, "Choose a campus").transform(Number),
    from_date: z.string().min(1, "Choose the first day"),
    to_date: z.string().min(1, "Choose the last day"),
    name: z
      .string()
      .trim()
      .min(1, "Enter a name, like 2026–27")
      .max(50, "Use 50 characters or fewer"),
    is_active: z.boolean(),
    is_admission_closed: z.boolean(),
    is_admission_fee_accepted: z.boolean(),
  })
  .refine((data) => data.to_date > data.from_date, {
    message: "The last day must be after the first day",
    path: ["to_date"],
  });

type FieldErrors = Partial<Record<keyof AcademicYearInput, string[]>>;

const SWITCHES = [
  {
    name: "is_active",
    label: "Active",
    description: "Inactive years are hidden from staff and families.",
    defaultChecked: true,
  },
  {
    name: "is_admission_closed",
    label: "Admission closed",
    description: "Families can no longer apply for this year.",
    defaultChecked: false,
  },
  {
    name: "is_admission_fee_accepted",
    label: "Accept application fees",
    description: "Families can pay the application fee for this year.",
    defaultChecked: true,
  },
] as const;

function getYearName(fromDate: string, toDate: string) {
  const fromYear = fromDate.slice(0, 4);
  const toYear = toDate.slice(0, 4);
  if (!fromYear || !toYear) return "";
  return fromYear === toYear ? fromYear : `${fromYear}–${toYear.slice(2)}`;
}

export default function AcademicYearForm({
  year,
  onSaved,
}: {
  year?: AcademicYearType;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [fromDate, setFromDate] = useState(year?.from_date ?? "");
  const [toDate, setToDate] = useState(year?.to_date ?? "");
  const [typedName, setTypedName] = useState(year?.name);
  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: AcademicYearInput) =>
      year
        ? updateAcademicYearMutationFn(year.id, data)
        : createAcademicYearMutationFn(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["academic-years"] });
      onSaved();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = academicYearSchema.safeParse({
      ...Object.fromEntries(formData),
      ...Object.fromEntries(
        SWITCHES.map(({ name }) => [name, formData.has(name)]),
      ),
    });
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  return (
    <>
      <form
        id="academic-year-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormField id="campus" label="Campus" error={errors.campus?.[0]}>
          <CampusSelect
            id="campus"
            name="campus"
            defaultValue={year ? String(year.campus) : ""}
            defaultLabel={year?.campus_name ?? "Choose a campus"}
            isInvalid={!!errors.campus}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField
            id="from_date"
            label="First day"
            error={errors.from_date?.[0]}
          >
            <Input
              id="from_date"
              name="from_date"
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              aria-invalid={!!errors.from_date}
              aria-describedby="from_date-error"
            />
          </FormField>
          <FormField id="to_date" label="Last day" error={errors.to_date?.[0]}>
            <Input
              id="to_date"
              name="to_date"
              type="date"
              min={fromDate}
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              aria-invalid={!!errors.to_date}
              aria-describedby="to_date-error"
            />
          </FormField>
        </div>
        <FormField id="name" label="Name" error={errors.name?.[0]}>
          <Input
            id="name"
            name="name"
            placeholder="2026–27"
            value={typedName ?? getYearName(fromDate, toDate)}
            onChange={(event) => setTypedName(event.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby="name-error"
          />
        </FormField>
        {SWITCHES.map((field) => (
          <SwitchField
            key={field.name}
            {...field}
            defaultChecked={year?.[field.name] ?? field.defaultChecked}
          />
        ))}
      </form>
      <FormFooter
        formId="academic-year-form"
        error={error}
        isPending={isPending}
      />
    </>
  );
}
