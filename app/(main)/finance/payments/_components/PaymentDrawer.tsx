import type { ReactNode } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import CopyButton from "@/app/(main)/_components/CopyButton";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { FileSkeleton } from "@/app/(main)/_components/Skeletons";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { feePaymentQueryFn } from "@/lib/api";
import type { FeePaymentType } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  formatDate,
  formatDateTime,
  joinText,
} from "../../../admission/_components/format";
import PaymentStatus from "../../../admission/families/[id]/_components/PaymentStatus";
import { formatRupees } from "../../../admission/setup/fees/_components/fees";
import ParentCard from "./ParentCard";
import ReviewFooter from "./ReviewFooter";

const IMAGE_URL = /\.(png|jpe?g|webp|gif)(\?|$)/i;

const getWay = (payment: FeePaymentType) =>
  joinText(payment.gateway_label, payment.gateway_payment_mode);

function getReceiptText(payment: FeePaymentType) {
  return [
    payment.campus_name,
    `${payment.kind_label} receipt, ${payment.reference}`,
    joinText(
      payment.child_name,
      payment.grade_name,
      payment.academic_year_name,
    ),
    ...payment.breakdown.map(
      ({ label, annual_amount }) =>
        `${label}: ${formatRupees(Number(annual_amount))}`,
    ),
    `Paid ${formatRupees(Number(payment.amount))}`,
    joinText(
      getWay(payment),
      payment.gateway_transaction_id,
      payment.paid_at && formatDate(payment.paid_at),
    ),
  ]
    .filter(Boolean)
    .join("\n");
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="card-label">{title}</h3>
      {children}
    </section>
  );
}

function Facts({
  title,
  rows,
}: {
  title: string;
  rows: [string, string | null | undefined | false][];
}) {
  const shown = rows.filter(([, value]) => value);

  if (shown.length === 0) return null;
  return (
    <Block title={title}>
      <dl className="grid gap-x-6 gap-y-3 rounded-lg border px-4 py-3 sm:grid-cols-2">
        {shown.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

function PaymentDetails({ payment }: { payment: FeePaymentType }) {
  const { form, history } = payment;
  const isReceipt = payment.gateway === "receipt";
  const parents = form?.parents ?? [];

  return (
    <>
      <SheetHeader className="flex-row items-start justify-between gap-3 border-b py-5 pr-14 pl-6">
        <div className="min-w-0">
          <SheetTitle className="text-lg font-bold tracking-tight">
            {payment.child_name || "Child not named yet"}
          </SheetTitle>
          <SheetDescription className="text-xs">
            {joinText(
              payment.reference,
              payment.grade_name,
              payment.campus_name,
            )}
          </SheetDescription>
        </div>
        <PaymentStatus status={payment.status} />
      </SheetHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-5">
        <div className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
          <div>
            <p className="card-label">Amount</p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight md:text-3xl tabular-nums">
              {formatRupees(Number(payment.amount))}
            </p>
          </div>
          {payment.status === "success" && (
            <CopyButton
              label="Copy the receipt"
              text={getReceiptText(payment)}
            />
          )}
        </div>
        <Facts
          title="Payment"
          rows={[
            ["Fee", payment.kind_label],
            ["Paid by", getWay(payment)],
            ["Reference", payment.gateway_transaction_id],
            ["Submitted", formatDateTime(payment.created_at)],
            [
              isReceipt ? "Approved on" : "Paid on",
              payment.paid_at && formatDateTime(payment.paid_at),
            ],
            [
              payment.gateway === "offline" ? "Received by" : "Checked by",
              payment.received_by_name,
            ],
            ["Payment no.", `#${payment.id}`],
          ]}
        />
        {payment.breakdown.length > 0 && (
          <Block title="What it covers">
            <ul className="divide-y rounded-lg border">
              {payment.breakdown.map(({ label, annual_amount }, index) => (
                <li
                  key={index}
                  className="flex justify-between gap-4 px-4 py-2"
                >
                  <span className="text-muted-foreground">{label}</span>
                  <span className="tabular-nums">
                    {formatRupees(Number(annual_amount))}
                  </span>
                </li>
              ))}
            </ul>
          </Block>
        )}
        {payment.receipt_url && (
          <Block title="Receipt">
            {IMAGE_URL.test(payment.receipt_url) && (
              <Image
                src={payment.receipt_url}
                alt="The receipt the family sent"
                width={600}
                height={800}
                unoptimized
                className="h-auto w-full rounded-lg border"
              />
            )}
            <a
              href={payment.receipt_url}
              target="_blank"
              rel="noopener"
              className="flex w-fit items-center gap-1.5 text-highlight underline-offset-4 hover:underline"
            >
              Open receipt
              <ExternalLink className="size-4 shrink-0" />
            </a>
          </Block>
        )}
        {payment.status === "failed" && payment.failure_reason && (
          <Block title="Reason">
            <p className="text-muted-foreground">{payment.failure_reason}</p>
          </Block>
        )}
        <Facts
          title="Child"
          rows={[
            ["Name", payment.child_name],
            ["Application no.", payment.reference],
            ["Grade", payment.grade_name],
            ["Academic year", payment.academic_year_name],
            ["Campus", payment.campus_name],
            [
              "Date of birth",
              form?.date_of_birth && formatDate(form.date_of_birth),
            ],
            ["Gender", form?.gender],
            ["Nationality", form?.nationality],
            ["Current school", form?.current_school],
            ["Admission step", form?.current_step],
            ["Application status", form?.application_status],
          ]}
        />
        <Block title="Parents">
          <div className="grid gap-3 sm:grid-cols-2">
            {parents.map((parent, index) => (
              <ParentCard
                key={index}
                relationship={parent.relationship || "Parent"}
                name={parent.name}
                work={[parent.occupation, parent.organisation]
                  .filter(Boolean)
                  .join(", ")}
                mobile={parent.mobile}
                email={parent.email}
                isPrimary={parent.is_primary === true}
                isAlumnus={parent.is_alumnus === true}
              />
            ))}
            {parents.length === 0 && (
              <ParentCard
                relationship="Enquiry by"
                name={payment.family_name}
                mobile={payment.family_phone}
                email={payment.family_email}
              />
            )}
          </div>
        </Block>
        <Facts
          title="Family"
          rows={[
            [
              "Enquiry by",
              parents.length > 0 &&
                !parents.some(
                  ({ mobile }) =>
                    mobile.slice(-10) === payment.family_phone.slice(-10),
                ) &&
                joinText(
                  payment.family_name,
                  payment.family_phone,
                  payment.family_email,
                ),
            ],
            ["Address", form?.address],
            [
              "Transport",
              typeof form?.wants_transport === "boolean" &&
                (form.wants_transport ? "Wanted" : "Not wanted"),
            ],
            ["Sibling at school", form?.sibling_name],
          ]}
        />
        {history && history.length > 1 && (
          <Block title="All payments for this child">
            <ul className="divide-y overflow-hidden rounded-lg border">
              {history.map((row) => (
                <li
                  key={row.id}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5",
                    row.id === payment.id && "bg-muted",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p>
                      {row.kind_label}
                      {row.id === payment.id && (
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          · this payment
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {joinText(
                        row.gateway_label,
                        formatDate(row.paid_at ?? row.created_at),
                        row.gateway_transaction_id,
                      )}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatRupees(Number(row.amount))}
                  </span>
                  <PaymentStatus status={row.status} />
                </li>
              ))}
            </ul>
          </Block>
        )}
      </div>
      <ReviewFooter
        paymentId={payment.id}
        isPending={isReceipt && payment.status === "pending"}
      />
    </>
  );
}

export default function PaymentDrawer({
  id,
  onClose,
}: {
  id: number;
  onClose: () => void;
}) {
  const query = useQuery({
    queryKey: ["admissions", "finance", "payment", id],
    queryFn: () => feePaymentQueryFn(id),
    enabled: id > 0,
  });

  return (
    <Sheet open={id > 0} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        aria-label="Payment"
        className="data-[side=right]:w-full data-[side=right]:sm:max-w-2xl"
      >
        {query.data ? (
          <PaymentDetails key={query.data.id} payment={query.data} />
        ) : (
          <div className="p-6">
            <QueryContent query={query} skeleton={<FileSkeleton />}>
              {() => null}
            </QueryContent>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
