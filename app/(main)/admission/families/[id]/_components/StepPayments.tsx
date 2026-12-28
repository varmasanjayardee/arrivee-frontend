import SheetButton from "@/app/(main)/_components/SheetButton";
import { reviewPaymentMutationFn } from "@/lib/api";
import type { ApplicationDetailType, JourneyStep } from "@/lib/types";
import { formatDateTime, joinText } from "../../../_components/format";
import { formatRupees } from "../../../setup/fees/_components/fees";
import DeskPaymentForm from "./DeskPaymentForm";
import PaymentStatus from "./PaymentStatus";
import ReviewActions from "./ReviewActions";
import { isFeePaid } from "./steps";

export default function StepPayments({
  application,
  step,
  source,
  canTake,
}: {
  application: ApplicationDetailType;
  step: JourneyStep;
  source: string;
  canTake: boolean;
}) {
  const payments = application.payments.filter(
    ({ step_id }) => step_id === step.id,
  );
  const amount = Number(application.fees[source]?.amount);
  const isPaid = isFeePaid(application, source);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[0.9375rem] font-bold">Payment</h4>
        {canTake && !isPaid && amount > 0 && (
          <SheetButton
            title="Take a payment at the desk"
            description={`${step.title}, ${formatRupees(amount)}`}
            variant="outline"
            size="sm"
            label="Take it at the desk"
          >
            {(close) => (
              <DeskPaymentForm
                applicationId={application.id}
                stepId={step.id}
                amount={amount}
                onSaved={close}
              />
            )}
          </SheetButton>
        )}
      </div>
      {payments.length === 0 && (
        <p className="text-muted-foreground">
          {amount > 0
            ? `${formatRupees(amount)} to pay. Not paid yet.`
            : "No fee is set for this child's campus, year and grade yet."}
        </p>
      )}
      <ul className="flex flex-col divide-y empty:hidden">
        {payments.map((payment) => (
          <li
            key={payment.id}
            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div>
              <p className="font-semibold">
                {payment.kind_label}, {formatRupees(Number(payment.amount))}
              </p>
              <p className="text-xs text-muted-foreground">
                {joinText(
                  payment.gateway_payment_mode || payment.gateway,
                  payment.gateway_transaction_id,
                  formatDateTime(payment.paid_at ?? payment.created_at),
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {payment.failure_reason}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {payment.receipt_url && (
                <a
                  href={payment.receipt_url}
                  target="_blank"
                  rel="noopener"
                  className="text-highlight underline underline-offset-4"
                >
                  Receipt
                </a>
              )}
              <PaymentStatus status={payment.status} />
              {payment.status === "pending" && (
                <ReviewActions
                  rejectLabel="Not accepted"
                  noteLabel="Why, so they can send the right receipt"
                  mutationFn={({ isApproved, note }) =>
                    reviewPaymentMutationFn(
                      application.id,
                      payment.id,
                      isApproved ? "approve" : "reject",
                      note,
                    )
                  }
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
