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
import { dropLeadMutationFn, postponeLeadMutationFn } from "@/lib/api";
import type { LeadFamilyType } from "@/lib/types";
import { text } from "../../setup/_components/schema";
import { laterDay } from "./LaterForm";

const LATER = "later";

const dropSchema = z.object({
  type: z.string("Choose a type"),
  reason: z.string("Choose a reason"),
  review_on: laterDay.optional(),
  note: text(4900),
});

type DropValues = z.infer<typeof dropSchema>;
type FieldErrors = Partial<Record<keyof DropValues, string[]>>;

export default function DropForm({
  families: [family],
  preset = "",
  onSaved,
}: {
  families: LeadFamilyType[];
  preset?: string;
  onSaved: () => void;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [type, setType] = useState(preset);
  const query = useLeadOptions();
  const { mutate, isPending, error } = useAdmissionMutation(
    ({ type, reason, review_on, note }: DropValues) =>
      review_on
        ? postponeLeadMutationFn(family.id, {
            review_on,
            note: [reason, note].filter(Boolean).join(". "),
          })
        : dropLeadMutationFn(family.id, { type, reason, note }),
    onSaved,
  );
  const isLater = type === LATER;
  const isApplying = family.lead.status === "applying";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = dropSchema.safeParse({
      note: "",
      ...Object.fromEntries(formData),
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
        id="drop-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormLoader query={query}>
          {({ drop_types }) => (
            <>
              <ChoiceField
                name="type"
                label="Type"
                options={drop_types}
                defaultValue={preset}
                error={errors.type?.[0]}
                onChange={setType}
              />
              {type && (
                <ChoiceField
                  key={type}
                  name="reason"
                  label="Reason"
                  options={(
                    drop_types.find(({ value }) => value === type)?.reasons ??
                    []
                  ).map((reason) => ({ value: reason, label: reason }))}
                  error={errors.reason?.[0]}
                />
              )}
            </>
          )}
        </FormLoader>
        {isLater && (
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
        )}
        {type && (
          <FormField id="note" label="Remark" error={errors.note?.[0]}>
            <Textarea id="note" name="note" placeholder="Optional" />
          </FormField>
        )}
        {isApplying && !isLater && (
          <p className="rounded-lg bg-warning/10 p-4 text-warning">
            This family has an open application. Dropping the lead withdraws it,
            and reopening the lead doesn&apos;t bring it back.
          </p>
        )}
      </form>
      <FormFooter
        formId="drop-form"
        error={error}
        isPending={isPending}
        label={
          isLater
            ? "Move to Later"
            : isApplying
              ? "Drop and withdraw"
              : "Drop the lead"
        }
      />
    </>
  );
}
