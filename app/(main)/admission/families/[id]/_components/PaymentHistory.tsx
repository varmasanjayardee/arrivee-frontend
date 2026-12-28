import type { ApplicationDetailType } from "@/lib/types";
import ReportTable from "../../../_components/ReportTable";
import Section from "../../../_components/Section";
import { formatDate } from "../../../_components/format";
import { formatRupees } from "../../../setup/fees/_components/fees";
import PaymentStatus from "./PaymentStatus";

const FEE_LABELS: Record<string, string> = {
  registration_fee: "Application fee",
  admission_fee: "Admission fee",
};

export default function PaymentHistory({
  application: { payments, fees },
}: {
  application: ApplicationDetailType;
}) {
  const plan = Object.entries(fees);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <Section
        title="Payments"
        description={
          payments.length
            ? "Approve receipts and take desk payments on the fee step above."
            : "No payments yet."
        }
      >
        {payments.length > 0 && (
          <ReportTable
            isText
            head={["Fee", "Amount", "Mode", "Status", "Date"]}
            rows={payments.map((payment) => ({
              key: String(payment.id),
              cells: [
                payment.kind_label,
                formatRupees(Number(payment.amount)),
                payment.gateway_payment_mode || payment.gateway,
                <PaymentStatus key="status" status={payment.status} />,
                formatDate(payment.paid_at ?? payment.created_at),
              ],
            }))}
          />
        )}
      </Section>
      <Section
        title="Fee plan"
        description={
          plan.length ? undefined : "No fee plan for this campus and grade."
        }
      >
        {plan.map(([source, { amount, lines }]) => (
          <div key={source} className="flex justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold">{FEE_LABELS[source] ?? source}</p>
              <p className="text-xs text-muted-foreground">
                {lines.map(({ label }) => label).join(", ") ||
                  "No plan published"}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums">
              {formatRupees(Number(amount))}
            </span>
          </div>
        ))}
      </Section>
    </div>
  );
}
