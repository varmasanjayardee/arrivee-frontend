import { useState, type FormEvent } from "react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { createNoteMutationFn } from "@/lib/api";
import type { FamilyType, NoteInput } from "@/lib/types";
import { text } from "../../../setup/_components/schema";

const noteSchema = z.object({
  body: text(5000).min(1, "Write the note first"),
  application: z.string().transform((value) => (value ? Number(value) : null)),
});

export default function NoteForm({
  file: { family, applications },
  childId,
  onSaved,
}: {
  file: FamilyType;
  childId?: number;
  onSaved: () => void;
}) {
  const [bodyError, setBodyError] = useState<string>();
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: NoteInput) => createNoteMutationFn(family.id, data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = noteSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setBodyError(z.flattenError(result.error).fieldErrors.body?.[0]);
      return;
    }
    setBodyError(undefined);
    mutate(result.data);
  }

  return (
    <>
      <form
        id="note-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormField id="body" label="Note" error={bodyError}>
          <Textarea
            id="body"
            name="body"
            rows={6}
            aria-invalid={!!bodyError}
            aria-describedby="body-error"
          />
        </FormField>
        <FormField id="application" label="About">
          <OptionSelect
            id="application"
            name="application"
            defaultValue={childId ? String(childId) : ""}
            options={[
              { value: "", label: "The whole family" },
              ...applications.map(({ id, child_name, reference }) => ({
                value: String(id),
                label: child_name || reference,
              })),
            ]}
          />
        </FormField>
      </form>
      <FormFooter
        formId="note-form"
        error={error}
        isPending={isPending}
        label="Save the note"
      />
    </>
  );
}
