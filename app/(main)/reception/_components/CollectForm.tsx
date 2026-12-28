import type { FormEvent } from "react";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Input } from "@/components/ui/input";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { collectDeliveryMutationFn } from "@/lib/api";
import type { DeliveryType } from "@/lib/types";

export default function CollectForm({
  delivery,
  onSaved,
}: {
  delivery: DeliveryType;
  onSaved: () => void;
}) {
  const { mutate, isPending, error } = useAdmissionMutation(
    (collectedBy: string) =>
      collectDeliveryMutationFn(delivery.id, collectedBy),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutate(String(new FormData(event.currentTarget).get("collected_by")));
  }

  return (
    <>
      <form id="collect-form" onSubmit={handleSubmit} className="flex-1 px-4">
        <FormField id="collected_by" label="Collected by">
          <Input
            id="collected_by"
            name="collected_by"
            required
            maxLength={150}
            autoComplete="off"
            defaultValue={delivery.recipient_label}
          />
        </FormField>
      </form>
      <FormFooter
        formId="collect-form"
        label="Mark collected"
        error={error}
        isPending={isPending}
      />
    </>
  );
}
