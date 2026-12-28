import { useState, type ComponentProps, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updatePaymentMutationFn, uploadFileMutationFn } from "@/lib/api";
import type { PaymentType } from "@/lib/types";
import FeePolicyInput from "./FeePolicyInput";
import { getPaymentSchema, type PaymentValues } from "./schema";

type FieldName = Exclude<keyof PaymentValues, "is_online">;
type FieldErrors = Partial<Record<FieldName, string[]>>;

// Stops password managers from saving or filling the key.
const NO_PASSWORD_MANAGER = {
  autoComplete: "new-password",
  "data-1p-ignore": true,
  "data-lpignore": "true",
  "data-bwignore": true,
};

export default function PaymentForm({
  campusId,
  payment,
  onSaved,
}: {
  campusId: number;
  payment: PaymentType;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isOnline, setIsOnline] = useState(payment.payment_gateway !== "");
  const [hasKey, setHasKey] = useState(payment.has_secret_key);
  const [isKeyVisible, setIsKeyVisible] = useState(false);
  const [policy, setPolicy] = useState<File | "">();
  const { mutate, isPending, error } = useMutation({
    mutationFn: async ({ is_online, secret_key, ...values }: PaymentValues) => {
      const isKeyChanged = secret_key || hasKey !== payment.has_secret_key;
      return updatePaymentMutationFn(campusId, {
        ...values,
        payment_gateway: is_online ? "icici" : "",
        secret_key: isKeyChanged ? secret_key : undefined,
        fee_policy_pdf: policy
          ? await uploadFileMutationFn("fee_policy", policy)
          : policy,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["campuses"] });
      onSaved();
    },
  });

  function handleRemoveKey() {
    setHasKey(false);
    setIsOnline(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = getPaymentSchema(payment, hasKey).safeParse({
      ...Object.fromEntries(new FormData(event.currentTarget)),
      is_online: isOnline,
    });
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  function renderField(
    name: FieldName,
    label: string,
    props: ComponentProps<"input"> & { isLong?: boolean } = {},
  ) {
    const { isLong, ...inputProps } = props;
    const shared = {
      id: name,
      name,
      defaultValue:
        name === "secret_key" || name === "confirm_account_number"
          ? ""
          : payment[name],
      "aria-invalid": !!errors[name],
      "aria-describedby": `${name}-error`,
    };
    return (
      <FormField id={name} label={label} error={errors[name]?.[0]}>
        {isLong ? (
          <Textarea {...shared} />
        ) : (
          <Input autoComplete="off" {...shared} {...inputProps} />
        )}
      </FormField>
    );
  }

  return (
    <>
      <form
        id="payment-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <h3 className="text-[0.9375rem] font-bold">Online payment</h3>
        <SwitchField
          name="is_online"
          label="Pay online"
          description="Families pay on ICICI Bank's secure page by UPI, card or net banking."
          checked={isOnline}
          onCheckedChange={setIsOnline}
        />
        <div className="grid grid-cols-2 gap-3">
          {renderField("merchant_id", "Merchant ID")}
          {renderField("aggregator_id", "Aggregator ID")}
        </div>
        {renderField("secret_key", hasKey ? "New secret key" : "Secret key", {
          type: isKeyVisible ? "text" : "password",
          placeholder: hasKey ? "Saved. Type here to replace it" : undefined,
          ...NO_PASSWORD_MANAGER,
        })}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsKeyVisible(!isKeyVisible)}
          >
            {isKeyVisible ? "Hide key" : "Show key"}
          </Button>
          {hasKey && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemoveKey}
            >
              Remove saved key
            </Button>
          )}
        </div>
        <p role="status" className="text-muted-foreground">
          {payment.has_secret_key && !hasKey
            ? "The saved key is removed when you save, and families can't pay online."
            : "A saved key is never shown again."}
        </p>

        <h3 className="border-t pt-4 text-[0.9375rem] font-bold">
          Bank account
        </h3>
        <p className="text-muted-foreground">
          For bank transfers. Fill in all of it, or leave it empty.
        </p>
        {renderField("invoice_bank_account_name", "Account name")}
        {renderField("invoice_bank_account_number", "Account number", {
          inputMode: "numeric",
        })}
        {renderField(
          "confirm_account_number",
          "Type the account number again if you change it",
          {
            inputMode: "numeric",
            onPaste: (event) => event.preventDefault(),
          },
        )}
        {renderField("invoice_bank_ifsc", "IFSC", {
          placeholder: "ICIC0001234",
          className: "uppercase placeholder:normal-case",
        })}
        <div className="grid grid-cols-2 gap-3">
          {renderField("invoice_bank_name", "Bank name")}
          {renderField("invoice_bank_branch", "Branch (optional)")}
        </div>

        <h3 className="border-t pt-4 text-[0.9375rem] font-bold">
          Shown to families
        </h3>
        {renderField("invoice_payment_note", "Payment note (optional)", {
          isLong: true,
        })}
        <FeePolicyInput
          fileUrl={payment.fee_policy_pdf_url}
          onChange={setPolicy}
        />

        <h3 className="border-t pt-4 text-[0.9375rem] font-bold">Receipt</h3>
        <div className="grid grid-cols-2 gap-3">
          {renderField("invoice_title", "Title")}
          {renderField("invoice_receipt_prefix", "Number prefix (optional)")}
        </div>
        {renderField("invoice_contact_number", "Contact number (optional)", {
          type: "tel",
        })}
        {renderField("invoice_email", "Email (optional)", { type: "email" })}
        {renderField("invoice_website", "Website (optional)", {
          type: "url",
          placeholder: "https://",
        })}
        {renderField("invoice_fee_policy", "Fee policy lines (optional)", {
          isLong: true,
        })}
        {renderField("invoice_footer_note", "Footer note (optional)", {
          isLong: true,
        })}
        {renderField("invoice_signature_label", "Signature label (optional)")}
      </form>
      <FormFooter formId="payment-form" error={error} isPending={isPending} />
    </>
  );
}
