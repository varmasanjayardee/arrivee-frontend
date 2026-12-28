import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import type { FeePaymentType } from "@/lib/types";
import { formatDate, joinText } from "../../../admission/_components/format";
import PaymentStatus from "../../../admission/families/[id]/_components/PaymentStatus";
import { formatRupees } from "../../../admission/setup/fees/_components/fees";
import ChildCell from "../../_components/ChildCell";

export const columns: DataTableColumn<FeePaymentType>[] = [
  {
    id: "child",
    header: "Child",
    cell: ({ row: { original: payment } }) => (
      <ChildCell name={payment.child_name} description={payment.reference} />
    ),
  },
  {
    id: "family",
    header: "Parent",
    cell: ({ row: { original: payment } }) => (
      <div className="max-w-52">
        <p className="truncate text-sm font-semibold">
          {payment.family_name || payment.family_email}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {payment.family_phone || payment.family_email}
        </p>
      </div>
    ),
  },
  {
    id: "class",
    header: "Class",
    cell: ({ row: { original: payment } }) => (
      <>
        <p>{payment.grade_name || "Grade not chosen"}</p>
        <p className="text-xs text-muted-foreground">
          {joinText(payment.campus_name, payment.academic_year_name)}
        </p>
      </>
    ),
  },
  { accessorKey: "kind_label", header: "Fee" },
  {
    id: "amount",
    header: "Amount",
    cell: ({ row: { original: payment } }) => (
      <span className="text-sm font-semibold tabular-nums">
        {formatRupees(Number(payment.amount))}
      </span>
    ),
  },
  {
    id: "mode",
    header: "Paid by",
    cell: ({ row: { original: payment } }) => (
      <div className="max-w-44">
        <p className="first-letter:uppercase">
          {payment.gateway_payment_mode || payment.gateway}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {payment.gateway_transaction_id}
        </p>
      </div>
    ),
  },
  {
    id: "date",
    header: "Date",
    cell: ({ row: { original: payment } }) => (
      <>
        <p>{formatDate(payment.paid_at ?? payment.created_at)}</p>
        <p className="text-xs text-muted-foreground">
          {payment.paid_at ? "Paid" : "Sent"}
        </p>
      </>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <PaymentStatus status={row.original.status} />,
  },
];
