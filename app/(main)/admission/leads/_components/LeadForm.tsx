import { useState, type FormEvent, type HTMLInputTypeAttribute } from "react";
import { z } from "zod";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { createLeadMutationFn, updateLeadMutationFn } from "@/lib/api";
import type { LeadFamilyType, LeadInput } from "@/lib/types";
import {
  mobileNumber,
  requiredEmail,
  text,
} from "../../setup/_components/schema";
import { CHANNELS } from "./options";

const leadSchema = z.object({
  name: text(200).min(1, "Enter the parent's name"),
  phone: z.union([z.literal(""), mobileNumber], {
    error: "Enter a 10-digit mobile number",
  }),
  email: requiredEmail,
  campus: z.string().transform((value) => (value ? Number(value) : null)),
  channel: z.string(),
  note: text(5000).optional(),
});

type FieldErrors = Partial<Record<keyof LeadInput, string[]>>;

export default function LeadForm({
  families: [family] = [],
  onSaved,
}: {
  families?: LeadFamilyType[];
  onSaved: (id: number) => void;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: LeadInput) =>
      family ? updateLeadMutationFn(family.id, data) : createLeadMutationFn(data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = leadSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    // A grade belongs to one campus, so it can't follow the family to another.
    const hasMoved = family && family.campus !== result.data.campus;
    mutate(hasMoved ? { ...result.data, grade: null } : result.data);
  }

  function renderInput(
    name: "name" | "phone" | "email",
    label: string,
    type: HTMLInputTypeAttribute,
    placeholder?: string,
  ) {
    return (
      <FormField id={name} label={label} error={errors[name]?.[0]}>
        <Input
          id={name}
          name={name}
          type={type}
          autoComplete="off"
          placeholder={placeholder}
          defaultValue={family?.[name]}
          aria-invalid={!!errors[name]}
          aria-describedby={`${name}-error`}
        />
      </FormField>
    );
  }

  return (
    <>
      <form
        id="lead-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        {renderInput("name", "Parent's name", "text")}
        {renderInput("phone", "Mobile number (optional)", "tel", "98765 43210")}
        {renderInput("email", "Email", "email", "name@example.com")}
        <FormField id="campus" label="Campus (optional)">
          <CampusSelect
            id="campus"
            name="campus"
            defaultValue={family?.campus ? String(family.campus) : ""}
            defaultLabel={family?.campus_name || "Not chosen yet"}
          />
        </FormField>
        <FormField id="channel" label="How they reached us">
          <OptionSelect
            id="channel"
            name="channel"
            defaultValue={family?.channel || CHANNELS[0].value}
            defaultLabel={family?.channel}
            options={CHANNELS}
          />
        </FormField>
        {!family && (
          <FormField id="note" label="Note" error={errors.note?.[0]}>
            <Textarea
              id="note"
              name="note"
              placeholder="What they asked about, when to call back"
            />
          </FormField>
        )}
      </form>
      <FormFooter formId="lead-form" error={error} isPending={isPending} />
    </>
  );
}
