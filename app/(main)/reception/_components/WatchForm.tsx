import { useState, type FormEvent } from "react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { createWatchMutationFn, updateWatchMutationFn } from "@/lib/api";
import type { WatchInput, WatchType } from "@/lib/types";
import { mobileNumber, text } from "../../admission/setup/_components/schema";

const watchSchema = z.object({
  name: text(150).min(1, "Enter the person's name"),
  phone: z.union([z.literal(""), mobileNumber], {
    error: "Enter a 10-digit mobile number",
  }),
  reason: text(2000).min(1, "Say what reception should do"),
});

export default function WatchForm({
  person,
  onSaved,
}: {
  person?: WatchType;
  onSaved: () => void;
}) {
  const [errors, setErrors] = useState<
    Partial<Record<keyof WatchInput, string[]>>
  >({});
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: WatchInput) =>
      person
        ? updateWatchMutationFn(person.id, data)
        : createWatchMutationFn(data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = watchSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  function getProps(name: keyof WatchInput) {
    return {
      id: name,
      name,
      defaultValue: person?.[name],
      "aria-invalid": !!errors[name],
      "aria-describedby": `${name}-error`,
    };
  }

  return (
    <>
      <form
        id="watch-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormField id="name" label="Name" error={errors.name?.[0]}>
          <Input autoComplete="off" {...getProps("name")} />
        </FormField>
        <FormField
          id="phone"
          label="Mobile number (optional)"
          error={errors.phone?.[0]}
        >
          <Input type="tel" autoComplete="off" {...getProps("phone")} />
        </FormField>
        <FormField
          id="reason"
          label="What reception should do"
          error={errors.reason?.[0]}
        >
          <Textarea
            placeholder="For example: not allowed to collect the child, call the principal first"
            {...getProps("reason")}
          />
        </FormField>
      </form>
      <FormFooter formId="watch-form" error={error} isPending={isPending} />
    </>
  );
}
