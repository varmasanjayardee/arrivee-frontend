import type { FormEvent } from "react";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Input } from "@/components/ui/input";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { createDeskPaymentMutationFn } from "@/lib/api";
import type { DeskPaymentInput } from "@/lib/types";
import { formatRupees } from "../../../setup/fees/_components/fees";

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "cheque", label: "Cheque" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card (at the desk)" },
];

export default function DeskPaymentForm({
  applicationId,
  stepId,
  amount,
  onSaved,
}: {
  applicationId: number;
  stepId: string;
  amount: number;
  onSaved: () => void;
}) {
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: DeskPaymentInput) =>
      createDeskPaymentMutationFn(applicationId, data),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    mutate({
      step_id: stepId,
      method: String(formData.get("method")),
      reference: String(formData.get("reference")).trim(),
    });
  }

  return (
    <>
      <form
        id="desk-payment-form"
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <p>It is recorded as paid now, and the step completes.</p>
        <FormField id="method" label="Paid by">
          <OptionSelect
            id="method"
            name="method"
            defaultValue={METHODS[0].value}
            options={METHODS}
          />
        </FormField>
        <FormField id="reference" label="Reference (optional)">
          <Input
            id="reference"
            name="reference"
            maxLength={150}
            autoComplete="off"
            placeholder="Cheque or transaction number"
          />
        </FormField>
      </form>
      <FormFooter
        formId="desk-payment-form"
        error={error}
        isPending={isPending}
        label={`Record ${formatRupees(amount)} as paid`}
      />
    </>
  );
}
