import { useState, type FormEvent } from "react";
import { z } from "zod";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { cn } from "@/lib/utils";
import AuthHeading from "../../_components/AuthHeading";
import {
  GROUP_FIELD_CLASS,
  GroupError,
  GroupInput,
  InputGroup,
} from "../../_components/InputGroup";
import SubmitButton from "../../_components/SubmitButton";

const ROLES = [
  { value: "owner", label: "Owner or director" },
  { value: "principal", label: "Principal" },
  { value: "head_of_admissions", label: "Head of admissions" },
  { value: "administrator", label: "Administrator" },
];

const schoolSchema = z.object({
  school_name: z.string().trim().min(2, "Enter your school's name"),
  city: z.string().trim().min(2, "Enter the city your school is in"),
  name: z.string().trim().min(2, "Enter your full name"),
  role: z.string().min(1, "Choose your role at the school"),
});

export type SchoolValues = z.infer<typeof schoolSchema>;

const FIELDS = [
  { name: "school_name", label: "School name", autoComplete: "organization" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "name", label: "Your name", autoComplete: "name" },
] as const;

export default function SchoolForm({
  defaultValues,
  onNext,
}: {
  defaultValues?: SchoolValues;
  onNext: (values: SchoolValues) => void;
}) {
  const [errors, setErrors] = useState<
    Partial<Record<keyof SchoolValues, string[]>>
  >({});

  const clearError = (name: keyof SchoolValues) =>
    setErrors((current) => ({ ...current, [name]: undefined }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = schoolSchema.safeParse(Object.fromEntries(formData));
    if (result.success) onNext(result.data);
    else setErrors(z.flattenError(result.error).fieldErrors);
  }

  return (
    <>
      <AuthHeading title="Tell us about your school">Step 1 of 2</AuthHeading>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-7 flex flex-col"
      >
        <InputGroup>
          {FIELDS.map(({ name, ...field }, index) => (
            <GroupInput
              key={name}
              name={name}
              defaultValue={defaultValues?.[name]}
              maxLength={255}
              autoFocus={index === 0}
              aria-invalid={!!errors[name]}
              aria-describedby="role-error"
              onChange={() => clearError(name)}
              {...field}
            />
          ))}
          <OptionSelect
            id="role"
            name="role"
            ariaLabel="Your role"
            defaultLabel="Your role"
            defaultValue={defaultValues?.role}
            options={ROLES}
            isInvalid={!!errors.role}
            onChange={() => clearError("role")}
            className={cn(
              GROUP_FIELD_CLASS,
              "w-full pr-4 data-[size=default]:h-14",
            )}
          />
        </InputGroup>
        <GroupError id="role-error">
          {
            (errors.school_name ??
              errors.city ??
              errors.name ??
              errors.role)?.[0]
          }
        </GroupError>
        <SubmitButton label="Continue" />
      </form>
    </>
  );
}
