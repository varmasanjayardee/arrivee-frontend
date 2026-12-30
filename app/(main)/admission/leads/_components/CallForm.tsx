import { useState, type FormEvent } from "react";
import { z } from "zod";
import ChoiceField from "@/app/(main)/_components/ChoiceField";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useLeadOptions } from "@/hooks/use-lead-options";
import { callLeadMutationFn } from "@/lib/api";
import type { LeadCallInput, LeadFamilyType } from "@/lib/types";
import { text } from "../../setup/_components/schema";

const callSchema = z
  .object({
    outcome: z.string("Choose what happened"),
    next_call_at: z
      .string()
      .refine((value) => !value || new Date(value) > new Date(), {
        error: "Choose a time from now on",
      })
      .transform((value) => (value ? new Date(value).toISOString() : null)),
    note: text(5000),
  })
  .refine(
    ({ outcome, next_call_at }) => outcome !== "callback" || next_call_at,
    { path: ["next_call_at"], error: "Choose when to call back" },
  );

type FieldErrors = Partial<Record<keyof LeadCallInput, string[]>>;

export default function CallForm({
  families: [family],
  preset,
  onSaved,
}: {
  families: LeadFamilyType[];
  preset?: string;
  onSaved: () => void;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const query = useLeadOptions();
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: LeadCallInput) => callLeadMutationFn(family.id, data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = callSchema.safeParse(Object.fromEntries(formData));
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
        id="call-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormLoader query={query}>
          {({ outcomes }) => (
            <ChoiceField
              name="outcome"
              label="What happened?"
              options={outcomes}
              defaultValue={preset}
              error={errors.outcome?.[0]}
            />
          )}
        </FormLoader>
        <FormField
          id="next_call_at"
          label="Call again at"
          error={errors.next_call_at?.[0]}
        >
          <Input
            id="next_call_at"
            name="next_call_at"
            type="datetime-local"
            aria-invalid={!!errors.next_call_at}
            aria-describedby="next_call_at-error"
          />
          <p className="text-muted-foreground">
            Leave it empty for 10 am on the next working day.
          </p>
        </FormField>
        <FormField id="note" label="Note" error={errors.note?.[0]}>
          <Textarea id="note" name="note" placeholder="What they said" />
        </FormField>
      </form>
      <FormFooter
        formId="call-form"
        error={error}
        isPending={isPending}
        label="Save the call"
      />
    </>
  );
}
