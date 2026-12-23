import { z } from "zod";
import type { PaymentType } from "@/lib/types";

const text = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`);

export const getPaymentSchema = (payment: PaymentType, hasKey: boolean) =>
  z
    .object({
      is_online: z.boolean(),
      merchant_id: text(255),
      aggregator_id: text(255),
      secret_key: z.string().trim(),
      invoice_bank_account_name: text(255),
      invoice_bank_account_number: z
        .string()
        .transform((value) => value.replace(/\s/g, ""))
        .pipe(
          z.string().regex(/^(\d{9,18})?$/, "An account number is 9 to 18 digits"),
        ),
      confirm_account_number: z
        .string()
        .transform((value) => value.replace(/\s/g, "")),
      invoice_bank_ifsc: z
        .string()
        .trim()
        .toUpperCase()
        .regex(
          /^([A-Z]{4}0[A-Z0-9]{6})?$/,
          "An IFSC is 11 characters, like ICIC0001234",
        ),
      invoice_bank_name: text(255),
      invoice_bank_branch: text(255),
      invoice_payment_note: z.string().trim(),
      invoice_title: text(100).min(1, "Enter a title, like Fee receipt"),
      invoice_receipt_prefix: text(50),
      invoice_contact_number: text(50),
      invoice_email: z
        .string()
        .trim()
        .pipe(
          z.union([
            z.literal(""),
            z.email("Enter an email address, like fees@school.org"),
          ]),
        ),
      invoice_website: z
        .string()
        .trim()
        .pipe(
          z.union([
            z.literal(""),
            z
              .url({
                protocol: /^https?$/,
                error: "Enter a full link that starts with https://",
              })
              .max(200, "Use a link of 200 characters or fewer"),
          ]),
        ),
      invoice_fee_policy: z.string().trim(),
      invoice_footer_note: z.string().trim(),
      invoice_signature_label: text(100),
    })
    .superRefine((data, context) => {
      function addError(field: keyof typeof data, message: string) {
        context.addIssue({ code: "custom", message, path: [field] });
      }

      if (data.is_online) {
        if (!data.merchant_id) addError("merchant_id", "Enter the merchant ID");
        if (!data.aggregator_id)
          addError("aggregator_id", "Enter the aggregator ID");
        if (!data.secret_key && !hasKey)
          addError("secret_key", "Enter the secret key");
      }

      const bankFields = [
        "invoice_bank_account_name",
        "invoice_bank_account_number",
        "invoice_bank_ifsc",
        "invoice_bank_name",
      ] as const;
      if (bankFields.some((field) => data[field])) {
        for (const field of bankFields) {
          if (!data[field])
            addError(field, "Fill in this too, or leave the bank empty");
        }
      }
      if (
        data.invoice_bank_account_number !==
          payment.invoice_bank_account_number &&
        data.confirm_account_number !== data.invoice_bank_account_number
      ) {
        addError("confirm_account_number", "The two account numbers differ");
      }
    });

export type PaymentValues = z.output<ReturnType<typeof getPaymentSchema>>;
