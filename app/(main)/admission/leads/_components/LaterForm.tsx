import { useState, type FormEvent } from "react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { postponeLeadMutationFn } from "@/lib/api";
import type { LeadFamilyType, LeadLaterInput } from "@/lib/types";
import { text } from "../../setup/_components/schema";
import { getToday } from "./options";

export const laterDay = z
  .string()
  .min(1, "Choose a day")
  .refine((day) => day > getToday(), { error: "Choose a day after today" });

const laterSchema = z.object({ review_on: laterDay, note: text(5000) });

type FieldErrors = Partial<Record<keyof LeadLaterInput, string[]>>;

export default function LaterForm({
  families: [family],
  onSaved,
}: {
  families: LeadFamilyType[];
  onSaved: () => void;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: LeadLaterInput) => postponeLeadMutationFn(family.id, data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = laterSchema.safeParse(Object.fromEntries(formData));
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
        id="later-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <p>The lead leaves the call list until the day you choose.</p>
        <FormField
          id="review_on"
          label="Look again on"
          error={errors.review_on?.[0]}
        >
          <Input
            id="review_on"
            name="review_on"
            type="date"
            aria-invalid={!!errors.review_on}
            aria-describedby="review_on-error"
          />
        </FormField>
        <FormField id="note" label="Note" error={errors.note?.[0]}>
          <Textarea
            id="note"
            name="note"
            placeholder="Which year they want, and why"
          />
        </FormField>
      </form>
      <FormFooter formId="later-form" error={error} isPending={isPending} />
    </>
  );
}
