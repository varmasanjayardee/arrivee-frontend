import { useState, type ComponentProps, type FormEvent } from "react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useDeskInfo, useDeskOptions } from "@/hooks/use-visitor-desk";
import { createDeliveryMutationFn, updateDeliveryMutationFn } from "@/lib/api";
import type { DeliveryType } from "@/lib/types";
import { text } from "../../admission/setup/_components/schema";
import HostSelect from "../../gate/_components/HostSelect";
import { optionalId } from "../../gate/_components/schema";

const deliverySchema = z
  .object({
    recipient: optionalId,
    recipient_name: text(150).default(""),
    courier: text(100).min(1, "Enter who brought it"),
    tracking_number: text(100),
    parcels: z.coerce
      .number<string>()
      .int("Enter a whole number")
      .min(1, "Enter 1 or more")
      .max(99, "Enter 99 or less"),
    notes: text(2000),
  })
  .refine(({ recipient, recipient_name }) => recipient || recipient_name, {
    error: "Enter the name on the parcel",
    path: ["recipient_name"],
  });

type DeliveryValues = z.output<typeof deliverySchema>;

export default function DeliveryForm({
  delivery,
  onSaved,
}: {
  delivery?: DeliveryType;
  onSaved: () => void;
}) {
  const { data: desk } = useDeskInfo();
  const options = useDeskOptions();
  const [recipient, setRecipient] = useState(delivery?.recipient ?? null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof DeliveryValues, string[]>>
  >({});
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: DeliveryValues) =>
      delivery
        ? updateDeliveryMutationFn(delivery.id, data)
        : createDeliveryMutationFn({ ...data, campus: desk?.campuses[0]?.id }),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = deliverySchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  function renderInput(
    name: "recipient_name" | "courier" | "tracking_number" | "parcels",
    label: string,
    props?: ComponentProps<typeof Input>,
  ) {
    return (
      <FormField id={name} label={label} error={errors[name]?.[0]}>
        <Input
          id={name}
          name={name}
          autoComplete="off"
          defaultValue={delivery?.[name]}
          aria-invalid={!!errors[name]}
          aria-describedby={`${name}-error`}
          {...props}
        />
      </FormField>
    );
  }

  return (
    <FormLoader query={options}>
      {({ hosts }) => (
        <>
          <form
            id="delivery-form"
            noValidate
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
          >
            <HostSelect
              id="recipient"
              label="Who it's for"
              emptyLabel="Not on the list (type a name)"
              hosts={hosts}
              defaultValue={recipient}
              onChange={(value) => setRecipient(value ? Number(value) : null)}
            />
            {!recipient && renderInput("recipient_name", "Name on the parcel")}
            {renderInput("courier", "Courier", {
              placeholder: "Blue Dart, Amazon, a vendor",
            })}
            {renderInput("tracking_number", "Tracking number (optional)")}
            {renderInput("parcels", "Parcels", {
              type: "number",
              min: 1,
              defaultValue: delivery?.parcels ?? 1,
            })}
            <FormField
              id="notes"
              label="Notes (optional)"
              error={errors.notes?.[0]}
            >
              <Textarea
                id="notes"
                name="notes"
                defaultValue={delivery?.notes}
              />
            </FormField>
          </form>
          <FormFooter
            formId="delivery-form"
            error={error}
            isPending={isPending}
          />
        </>
      )}
    </FormLoader>
  );
}
