import { useState, type FormEvent, type HTMLInputTypeAttribute } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import ImageInput from "@/app/(main)/_components/ImageInput";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Input } from "@/components/ui/input";
import {
  createStaffMutationFn,
  updateStaffMutationFn,
  uploadFileMutationFn,
} from "@/lib/api";
import type { StaffInput, StaffKind, StaffType } from "@/lib/types";
import GateSelect from "./GateSelect";
import { COUNSELLOR_TYPES } from "./staff";

type StaffValues = Omit<StaffInput, "kind" | "photo_key">;
type FieldErrors = Partial<Record<keyof StaffValues, string[]>>;

const text = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`);

const baseSchema = z.object({
  honorific: z.string(),
  first_name: text(100).min(1, "Enter their first name"),
  middle_name: text(100),
  last_name: text(100),
  gender: z.string(),
  phone_number: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{10,13}$/, "Enter a 10-digit mobile number")),
  email: z
    .string()
    .trim()
    .pipe(z.email("Enter an email address, like name@school.org")),
  campus: z.string().min(1, "Choose a campus").transform(Number),
  employee_id: text(100),
  joining_date: z.string().transform((value) => value || null),
});

const languages = z
  .string()
  .transform((value) => [
    ...new Set(
      value
        .split(",")
        .map((language) => language.trim())
        .filter(Boolean),
    ),
  ])
  .pipe(z.array(z.string().max(50, "Separate languages with commas")));

const STAFF_SCHEMAS: Record<StaffKind, z.ZodType<StaffValues>> = {
  counsellor: baseSchema.extend({
    staff_type: z.string().min(1, "Choose the type").transform(Number),
    languages,
  }),
  guard: baseSchema.extend({
    gate: z.string().min(1, "Choose the gate they work at").transform(Number),
  }),
  reception: baseSchema.extend({ languages }),
  finance: baseSchema.extend({ languages }),
};

const toOptions = (emptyLabel: string, values: string[]) => [
  { value: "", label: emptyLabel },
  ...values.map((value) => ({ value, label: value })),
];
const HONORIFICS = toOptions("None", ["Mr", "Ms", "Mrs", "Dr"]);
const GENDERS = toOptions("Not given", ["Female", "Male", "Prefer not to say"]);

export default function StaffForm({
  kind,
  staff,
  onSaved,
}: {
  kind: StaffKind;
  staff?: StaffType;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photo, setPhoto] = useState<File | "">();
  const savedCampus = staff ? String(staff.campus) : "";
  const [campusId, setCampusId] = useState(savedCampus);
  const { mutate, isPending, error } = useMutation({
    mutationFn: async (values: StaffValues) => {
      const data = {
        ...values,
        kind,
        photo_key: photo
          ? await uploadFileMutationFn("staff_photo", photo)
          : photo,
      };
      return staff
        ? updateStaffMutationFn(staff.id, data)
        : createStaffMutationFn(data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["staff"] });
      onSaved();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = STAFF_SCHEMAS[kind].safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  function renderInput(
    name: keyof StaffValues,
    label: string,
    options: { type?: HTMLInputTypeAttribute; placeholder?: string } = {},
  ) {
    const value = staff?.[name];
    return (
      <FormField id={name} label={label} error={errors[name]?.[0]}>
        <Input
          id={name}
          name={name}
          autoComplete="off"
          defaultValue={Array.isArray(value) ? value.join(", ") : (value ?? "")}
          aria-invalid={!!errors[name]}
          aria-describedby={`${name}-error`}
          {...options}
        />
      </FormField>
    );
  }

  const isSavedCampus = campusId === savedCampus;

  return (
    <>
      <form
        id="staff-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <ImageInput
          id="photo"
          label="Photo"
          imageUrl={staff?.photo}
          types={["image/png", "image/jpeg", "image/webp"]}
          maxMb={5}
          onChange={setPhoto}
        />
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <FormField id="honorific" label="Title">
            <OptionSelect
              id="honorific"
              name="honorific"
              defaultValue={staff?.honorific}
              defaultLabel={staff?.honorific}
              options={HONORIFICS}
            />
          </FormField>
          {renderInput("first_name", "First name")}
          {renderInput("middle_name", "Middle name")}
          {renderInput("last_name", "Last name")}
        </div>
        {renderInput("phone_number", "Mobile number", {
          type: "tel",
          placeholder: "98765 43210",
        })}
        {renderInput("email", "Email", {
          type: "email",
          placeholder: "name@school.org",
        })}
        <FormField id="campus" label="Campus" error={errors.campus?.[0]}>
          <CampusSelect
            id="campus"
            name="campus"
            defaultValue={savedCampus}
            defaultLabel={staff?.campus_name || "Choose a campus"}
            isInvalid={!!errors.campus}
            onChange={setCampusId}
          />
        </FormField>
        {kind === "guard" && (
          <FormField id="gate" label="Gate" error={errors.gate?.[0]}>
            <GateSelect
              key={campusId}
              campusId={campusId}
              defaultValue={
                isSavedCampus && staff?.gate ? String(staff.gate) : ""
              }
              defaultLabel={
                (isSavedCampus && staff?.gate_name) || "Choose a gate"
              }
              isInvalid={!!errors.gate}
            />
          </FormField>
        )}
        {kind === "counsellor" && (
          <FormField
            id="staff_type"
            label="Counsellor type"
            error={errors.staff_type?.[0]}
          >
            <OptionSelect
              id="staff_type"
              name="staff_type"
              defaultValue={String(staff?.staff_type ?? 11)}
              options={COUNSELLOR_TYPES}
              isInvalid={!!errors.staff_type}
            />
          </FormField>
        )}
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          {renderInput("employee_id", "Employee ID")}
          {renderInput("joining_date", "Joining date", { type: "date" })}
        </div>
        <FormField id="gender" label="Gender">
          <OptionSelect
            id="gender"
            name="gender"
            defaultValue={staff?.gender}
            defaultLabel={staff?.gender}
            options={GENDERS}
          />
        </FormField>
        {kind !== "guard" &&
          renderInput("languages", "Languages they speak", {
            placeholder: "English, Hindi",
          })}
      </form>
      <FormFooter formId="staff-form" error={error} isPending={isPending} />
    </>
  );
}
