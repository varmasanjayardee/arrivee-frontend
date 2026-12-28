import { useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useDeskInfo } from "@/hooks/use-visitor-desk";
import { createEnquiryMutationFn } from "@/lib/api";
import {
  mobileNumber,
  requiredEmail,
  text,
} from "../../admission/setup/_components/schema";

const enquirySchema = z.object({
  name: text(200).min(1, "Enter the parent's name"),
  phone: mobileNumber,
  email: requiredEmail,
  note: text(5000),
});

type EnquiryValues = z.output<typeof enquirySchema>;

const FIELDS = [
  { name: "name", label: "Parent's name", type: "text" },
  { name: "phone", label: "Mobile number", type: "tel" },
  { name: "email", label: "Email, for their portal link", type: "email" },
] as const;

export default function EnquiryForm({ onDone }: { onDone: () => void }) {
  const desk = useDeskInfo();
  const [errors, setErrors] = useState<
    Partial<Record<keyof EnquiryValues, string[]>>
  >({});
  const { mutate, reset, variables, isPending, isSuccess, error } =
    useAdmissionMutation((data: EnquiryValues) =>
      createEnquiryMutationFn({ ...data, campus: desk.data?.campuses[0]?.id }),
    );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = enquirySchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  if (isSuccess) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 p-8 text-center text-sm"
      >
        <CircleCheck className="size-10 text-success" />
        <p className="text-lg font-bold tracking-tight">
          {variables.name} is with the admissions team
        </p>
        <p className="max-w-prose text-muted-foreground">
          They are on the Leads page as a walk-in, and a counsellor will follow
          up. If one is free now, call them to the desk.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button onClick={onDone}>Done</Button>
          <Button variant="outline" onClick={() => reset()}>
            Take another enquiry
          </Button>
        </div>
      </div>
    );
  }
  return (
    <>
      <form
        id="enquiry-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 text-sm"
      >
        {FIELDS.map(({ name, label, type }) => (
          <FormField
            key={name}
            id={name}
            label={label}
            error={errors[name]?.[0]}
          >
            <Input
              id={name}
              name={name}
              type={type}
              autoComplete="off"
              aria-invalid={!!errors[name]}
              aria-describedby={`${name}-error`}
            />
          </FormField>
        ))}
        <FormField
          id="note"
          label="What they asked (optional)"
          error={errors.note?.[0]}
        >
          <Textarea
            id="note"
            name="note"
            placeholder="Child's age or grade, when they want to join, questions for the counsellor"
          />
        </FormField>
      </form>
      <FormFooter
        formId="enquiry-form"
        error={error ?? desk.error}
        isPending={isPending || desk.isPending}
        label="Send to the admissions team"
        pendingLabel="Sending..."
      />
    </>
  );
}
