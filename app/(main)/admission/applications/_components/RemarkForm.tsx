import { useState, type FormEvent } from "react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { updateApplicationMutationFn } from "@/lib/api";
import type { ApplicationType, RemarkInput } from "@/lib/types";
import { text } from "../../setup/_components/schema";

export type RemarkApplication = Pick<
  ApplicationType,
  "id" | "child_name" | "reference" | "remark" | "remark_message"
>;

const remarkSchema = z.object({
  remark: text(100).min(1, "Write the remark"),
  remark_message: text(5000),
});

export default function RemarkForm({
  application: { id, remark, remark_message },
  onSaved,
}: {
  application: RemarkApplication;
  onSaved: () => void;
}) {
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>(
    {},
  );
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: RemarkInput) => updateApplicationMutationFn(id, data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = remarkSchema.safeParse(Object.fromEntries(formData));
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    if (result.success) mutate(result.data);
  }

  return (
    <>
      <form
        id="remark-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormField id="remark" label="Remark" error={errors.remark?.[0]}>
          <Input
            id="remark"
            name="remark"
            placeholder="For example B-"
            maxLength={100}
            defaultValue={remark}
            aria-invalid={!!errors.remark}
            aria-describedby="remark-error"
          />
        </FormField>
        <FormField
          id="remark_message"
          label="Remark message"
          error={errors.remark_message?.[0]}
        >
          <Textarea
            id="remark_message"
            name="remark_message"
            rows={6}
            defaultValue={remark_message}
            aria-invalid={!!errors.remark_message}
            aria-describedby="remark_message-error"
          />
        </FormField>
      </form>
      <FormFooter
        formId="remark-form"
        error={error}
        isPending={isPending}
        label="Save the remark"
      >
        {remark && (
          <Button
            variant="outline"
            disabled={isPending}
            onClick={() => mutate({ remark: "", remark_message: "" })}
          >
            Remove the remark
          </Button>
        )}
      </FormFooter>
    </>
  );
}
