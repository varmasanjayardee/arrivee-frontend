import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateProfileMutationFn } from "@/lib/api";
import type { ProfileInput, ProfileType } from "@/lib/types";

type FieldName = keyof ProfileInput;
type Field = { name: FieldName; label: string; type?: "date" | "tel" };

const PERSONAL_FIELDS: Field[] = [
  { name: "salutation", label: "Title" },
  { name: "gender", label: "Gender" },
  { name: "date_of_birth", label: "Date of birth", type: "date" },
  { name: "blood_group", label: "Blood group" },
  { name: "marital_status", label: "Marital status" },
  { name: "nationality", label: "Nationality" },
];

const CONTACT_FIELDS: Field[] = [
  { name: "mobile_no", label: "Mobile", type: "tel" },
  { name: "phone_no", label: "Other phone", type: "tel" },
  { name: "address", label: "Address" },
  { name: "city", label: "City" },
  { name: "state", label: "State" },
  { name: "country", label: "Country" },
];

const text = z.string().trim();
const shortText = text.max(100, "Use 100 characters or fewer");
const phone = text.regex(
  /^(\+?[0-9 ()-]{7,20})?$/,
  "Enter a valid phone number",
);

const profileSchema = z.object({
  salutation: text,
  gender: text,
  date_of_birth: text
    .refine(
      (date) => !date || new Date(date) < new Date(),
      "Enter a date in the past",
    )
    .transform((date) => date || null),
  blood_group: text,
  marital_status: text,
  nationality: shortText,
  mobile_no: phone,
  phone_no: phone,
  address: text,
  city: shortText,
  state: shortText,
  country: shortText,
});

export default function ProfileForm({ profile }: { profile: ProfileType }) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<Partial<Record<FieldName, string[]>>>(
    {},
  );
  const saved: ProfileInput = { ...profile.personal, ...profile.contact };
  const choices: Partial<Record<FieldName, string[]>> = profile.choices;
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: updateProfileMutationFn,
    onSuccess: (data) => queryClient.setQueryData(["profile"], data),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = profileSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    // An older saved choice that is no longer offered would be rejected, so send only what changed.
    mutate(
      Object.fromEntries(
        Object.entries(result.data).filter(
          ([name, value]) => (value ?? "") !== (saved[name as FieldName] ?? ""),
        ),
      ),
    );
  }

  function renderField({ name, label, type }: Field) {
    const value = saved[name] ?? "";
    const controlProps = {
      id: name,
      name,
      defaultValue: value,
      "aria-invalid": !!errors[name],
      "aria-describedby": `${name}-error`,
    };
    return (
      <div key={name} className={name === "address" ? "sm:col-span-2" : ""}>
        <FormField id={name} label={label} error={errors[name]?.[0]}>
          {choices[name] ? (
            <OptionSelect
              id={name}
              name={name}
              defaultValue={value}
              defaultLabel={value}
              options={[
                { value: "", label: "Not set" },
                ...choices[name].map((choice) => ({
                  value: choice,
                  label: choice,
                })),
              ]}
            />
          ) : name === "address" ? (
            <Textarea {...controlProps} />
          ) : (
            <Input type={type} {...controlProps} />
          )}
        </FormField>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6">
      {!profile.editable && (
        <p className="mb-6 rounded-xl bg-highlight-soft p-4 text-sm">
          This is the school&apos;s admin login. It has no staff record, so
          personal details can&apos;t be saved here.
        </p>
      )}
      <fieldset disabled={!profile.editable}>
        <h3 className="mb-4 text-[0.9375rem] font-bold">Personal details</h3>
        <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
          {PERSONAL_FIELDS.map(renderField)}
        </div>
        <h3 className="mt-4 mb-4 text-[0.9375rem] font-bold">Contact</h3>
        <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
          {CONTACT_FIELDS.map(renderField)}
        </div>
      </fieldset>
      {profile.editable && (
        <div className="mt-4 flex items-center justify-end gap-4">
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error.message}
            </p>
          ) : (
            <p role="status" className="text-sm text-muted-foreground">
              {isSuccess && "Profile saved"}
            </p>
          )}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save changes"}
          </Button>
        </div>
      )}
    </form>
  );
}
