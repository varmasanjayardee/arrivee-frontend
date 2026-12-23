import { useState, type FormEvent } from "react";
import { z } from "zod";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Input } from "@/components/ui/input";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { createChildMutationFn } from "@/lib/api";
import type { ChildInput, LeadFamilyType } from "@/lib/types";
import { text } from "../../setup/_components/schema";
import AcademicYearSelect from "../../setup/fees/_components/AcademicYearSelect";
import GradeSelect from "./GradeSelect";

const optionalId = z
  .string()
  .transform((value) => (value ? Number(value) : null));

const childSchema = z.object({
  child_name: text(200).min(1, "Enter the child's name"),
  campus: z
    .string()
    .min(1, "Choose the campus they're applying to")
    .transform(Number),
  academic_year: optionalId,
  grade: optionalId,
});

type FieldErrors = Partial<Record<keyof ChildInput, string[]>>;

export default function ChildForm({
  families: [family],
  onSaved,
}: {
  families: LeadFamilyType[];
  onSaved: (id: number) => void;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [campusId, setCampusId] = useState(
    family.campus ? String(family.campus) : "",
  );
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: ChildInput) => createChildMutationFn(family.id, data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = childSchema.safeParse(Object.fromEntries(formData));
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
        id="child-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <p>Their application starts at the first step of your journey.</p>
        <FormField
          id="child_name"
          label="Child's name"
          error={errors.child_name?.[0]}
        >
          <Input
            id="child_name"
            name="child_name"
            autoComplete="off"
            aria-invalid={!!errors.child_name}
            aria-describedby="child_name-error"
          />
        </FormField>
        <FormField id="campus" label="Campus" error={errors.campus?.[0]}>
          <CampusSelect
            id="campus"
            name="campus"
            defaultValue={campusId}
            defaultLabel={family.campus_name || "Choose a campus"}
            isInvalid={!!errors.campus}
            onChange={setCampusId}
          />
        </FormField>
        <FormField id="academic_year" label="Academic year (optional)">
          <AcademicYearSelect
            key={campusId}
            campusId={campusId}
            defaultLabel="Choose later"
            isInvalid={false}
            isActiveOnly
          />
        </FormField>
        <FormField id="grade" label="Applying for (optional)">
          <GradeSelect key={campusId} campusId={campusId} />
        </FormField>
      </form>
      <FormFooter
        formId="child-form"
        error={error}
        isPending={isPending}
        label="Add the child"
      />
    </>
  );
}
