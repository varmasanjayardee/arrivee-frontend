import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { z } from "zod";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createFeePlanMutationFn, updateFeePlanMutationFn } from "@/lib/api";
import type {
  FeeItemType,
  FeeOptionsType,
  FeePlanInput,
  FeePlanType,
} from "@/lib/types";
import AcademicYearSelect from "./AcademicYearSelect";
import FeeItemFields from "./FeeItemFields";
import GradesField from "./GradesField";
import { formatRupees, getTotal } from "./fees";

const KIND_HINTS: Record<string, string> = {
  registration: "Paid in full once the application is submitted.",
  admission: "Paid in full when the family accepts the offer.",
};

const TERM_OPTIONS = ["1", "2", "3", "4"].map((value) => ({
  value,
  label: value,
}));

const planSchema = z
  .object({
    kind: z.string(),
    campus: z.string().min(1, "Choose a campus").transform(Number),
    academic_year: z
      .string()
      .min(1, "Choose an academic year")
      .transform(Number),
    grades: z.array(z.number()),
    terms_per_year: z.number(),
    notes: z.string().trim(),
    items: z.array(
      z.object({
        fee_type: z.string().min(1, "Choose a fee"),
        label: z.string().trim().max(150, "Use 150 characters or fewer"),
        amount: z
          .string()
          .trim()
          .regex(/^\d{1,10}(\.\d{1,2})?$/, "Enter an amount, like 25000")
          .refine((amount) => Number(amount) > 0, "Enter more than 0"),
        frequency: z.string(),
        is_optional: z.boolean(),
        is_refundable: z.boolean(),
        sequence: z.number(),
      }),
    ),
  })
  .superRefine(({ kind, items }, context) => {
    const first = items.findIndex(({ fee_type }) => fee_type === kind);
    items.forEach(({ fee_type }, index) => {
      if (fee_type === kind && index !== first) {
        context.addIssue({
          code: "custom",
          message: "This fee is already in the plan",
          path: ["items", index, "fee_type"],
        });
      }
    });
  });

type Line = FeeItemType & { key: string };

const createLine = (): Line => ({
  key: crypto.randomUUID(),
  fee_type: "",
  label: "",
  amount: "",
  frequency: "one_time",
  is_optional: false,
  is_refundable: false,
});

export default function FeePlanForm({
  plan,
  options,
  onSaved,
}: {
  plan?: FeePlanType;
  options: FeeOptionsType;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const savedCampus = plan ? String(plan.campus) : "";
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [kind, setKind] = useState(
    plan?.kind ?? options.fee_plan_kinds[0].value,
  );
  const [campusId, setCampusId] = useState(savedCampus);
  const [grades, setGrades] = useState(plan?.grades ?? []);
  const [termsPerYear, setTermsPerYear] = useState(plan?.terms_per_year ?? 3);
  const [lines, setLines] = useState<Line[]>(
    () =>
      plan?.items.map((item) => ({ ...item, key: String(item.id) })) ?? [
        createLine(),
      ],
  );
  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: FeePlanInput) =>
      plan
        ? updateFeePlanMutationFn(plan.id, data)
        : createFeePlanMutationFn(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["fee-plans"] });
      onSaved();
    },
  });

  function handleKindChange(value: string) {
    setKind(value);
    setLines(lines.map((line) => ({ ...line, fee_type: "" })));
  }

  function handleCampusChange(value: string) {
    setCampusId(value);
    setGrades([]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = planSchema.safeParse({
      ...Object.fromEntries(formData),
      kind,
      grades,
      terms_per_year: termsPerYear,
      items: lines.map((line, sequence) => ({ ...line, sequence })),
    });
    if (!result.success) {
      // Reversed, so a field with two problems shows the first.
      const issues = result.error.issues.toReversed();
      setErrors(
        Object.fromEntries(
          issues.map(({ path, message }) => [path.join("."), message]),
        ),
      );
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  const isSavedCampus = !!plan && campusId === savedCampus;

  return (
    <>
      <form
        id="fee-plan-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        {!plan && (
          <FormField id="kind" label="Fee">
            <OptionSelect
              id="kind"
              defaultValue={kind}
              options={options.fee_plan_kinds}
              onChange={handleKindChange}
            />
          </FormField>
        )}
        <p className="text-muted-foreground">
          {plan && `${plan.kind_label}. `}
          {KIND_HINTS[kind]}
        </p>
        <FormField id="campus" label="Campus" error={errors.campus}>
          <CampusSelect
            id="campus"
            name="campus"
            defaultValue={savedCampus}
            defaultLabel={plan?.campus_name ?? "Choose a campus"}
            isInvalid={!!errors.campus}
            onChange={handleCampusChange}
          />
        </FormField>
        <FormField
          id="academic_year"
          label="Academic year"
          error={errors.academic_year}
        >
          <AcademicYearSelect
            key={campusId}
            campusId={campusId}
            defaultValue={isSavedCampus ? String(plan.academic_year) : ""}
            defaultLabel={
              isSavedCampus ? plan.academic_year_name : "Choose a year"
            }
            isInvalid={!!errors.academic_year}
          />
        </FormField>
        <GradesField campusId={campusId} value={grades} onChange={setGrades} />
        <section className="flex flex-col gap-3">
          <h3 className="text-[0.9375rem] font-bold">What they pay</h3>
          <ul className="flex flex-col gap-3">
            {lines.map((line, index) => (
              <FeeItemFields
                key={line.key}
                item={line}
                index={index}
                kind={kind}
                termsPerYear={termsPerYear}
                options={options}
                errors={errors}
                onChange={(changes) =>
                  setLines(
                    lines.map((item) =>
                      item.key === line.key ? { ...item, ...changes } : item,
                    ),
                  )
                }
                onRemove={
                  lines.length > 1
                    ? () => {
                        setLines(lines.filter(({ key }) => key !== line.key));
                        setErrors({});
                      }
                    : undefined
                }
              />
            ))}
          </ul>
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() => setLines([...lines, createLine()])}
          >
            <Plus />
            Add line
          </Button>
        </section>
        {lines.some(({ frequency }) => frequency === "term") && (
          <FormField id="terms_per_year" label="Terms a year">
            <OptionSelect
              id="terms_per_year"
              defaultValue={String(termsPerYear)}
              options={TERM_OPTIONS}
              onChange={(value) => setTermsPerYear(Number(value))}
            />
          </FormField>
        )}
        <FormField id="notes" label="Notes (optional)">
          <Textarea id="notes" name="notes" defaultValue={plan?.notes} />
        </FormField>
        <p role="status" className="border-t py-3 font-semibold">
          The family pays {formatRupees(getTotal(lines, termsPerYear))}
          <span className="block font-normal text-muted-foreground">
            Optional lines are not counted.
          </span>
        </p>
      </form>
      <FormFooter formId="fee-plan-form" error={error} isPending={isPending} />
    </>
  );
}
