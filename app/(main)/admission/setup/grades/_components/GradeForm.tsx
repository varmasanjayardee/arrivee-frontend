import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Input } from "@/components/ui/input";
import { createGradeMutationFn, updateGradeMutationFn } from "@/lib/api";
import type { GradeInput, GradeType } from "@/lib/types";
import { STAGES } from "./stages";

const gradeSchema = z.object({
  campus: z.string().min(1, "Choose a campus").transform(Number),
  name: z
    .string()
    .trim()
    .min(1, "Enter a grade, like Year 3")
    .max(100, "Use 100 characters or fewer"),
  label: z.string().trim().max(150, "Use 150 characters or fewer"),
  stage: z.string().min(1, "Choose a stage"),
  is_active: z.boolean(),
});

type FieldErrors = Partial<Record<keyof GradeInput, string[]>>;

export default function GradeForm({
  grade,
  onSaved,
}: {
  grade?: GradeType;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<FieldErrors>({});
  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: GradeInput) =>
      grade
        ? updateGradeMutationFn(grade.id, data)
        : createGradeMutationFn(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["grades"] });
      onSaved();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = gradeSchema.safeParse({
      ...Object.fromEntries(formData),
      is_active: formData.has("is_active"),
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
        id="grade-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormField id="campus" label="Campus" error={errors.campus?.[0]}>
          <CampusSelect
            id="campus"
            name="campus"
            defaultValue={grade && String(grade.campus)}
            defaultLabel={grade?.campus_name ?? "Choose a campus"}
            isInvalid={!!errors.campus}
          />
        </FormField>
        <FormField id="name" label="Grade" error={errors.name?.[0]}>
          <Input
            id="name"
            name="name"
            placeholder="Year 3"
            defaultValue={grade?.name}
            aria-invalid={!!errors.name}
            aria-describedby="name-error"
          />
        </FormField>
        <FormField
          id="label"
          label="Shown to families as (optional)"
          error={errors.label?.[0]}
        >
          <Input
            id="label"
            name="label"
            placeholder="NIDO (12 to 18 months)"
            defaultValue={grade?.label}
            aria-invalid={!!errors.label}
            aria-describedby="label-error"
          />
        </FormField>
        <FormField id="stage" label="Cambridge stage" error={errors.stage?.[0]}>
          <OptionSelect
            id="stage"
            name="stage"
            defaultValue={grade?.stage}
            defaultLabel="Choose a stage"
            options={STAGES}
            isInvalid={!!errors.stage}
          />
        </FormField>
        <SwitchField
          name="is_active"
          label="Active"
          description="Families can choose this grade when they apply."
          defaultChecked={grade?.is_active ?? true}
        />
      </form>
      <FormFooter formId="grade-form" error={error} isPending={isPending} />
    </>
  );
}
