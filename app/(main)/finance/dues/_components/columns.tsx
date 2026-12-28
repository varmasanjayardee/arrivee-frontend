import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { Badge } from "@/components/ui/badge";
import type { FeeDueType } from "@/lib/types";
import {
  formatAge,
  formatDate,
  joinText,
} from "../../../admission/_components/format";
import DeskPaymentForm from "../../../admission/families/[id]/_components/DeskPaymentForm";
import { formatRupees } from "../../../admission/setup/fees/_components/fees";
import ChildCell from "../../_components/ChildCell";

export const columns: DataTableColumn<FeeDueType>[] = [
  {
    id: "child",
    header: "Child",
    cell: ({ row: { original: due } }) => (
      <ChildCell name={due.child_name} description={due.reference} />
    ),
  },
  {
    id: "family",
    header: "Parent",
    cell: ({ row: { original: due } }) => (
      <div className="max-w-52">
        <p className="truncate text-sm font-semibold">
          {due.family_name || due.family_email}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {due.family_phone || due.family_email}
        </p>
      </div>
    ),
  },
  {
    id: "class",
    header: "Class",
    cell: ({ row: { original: due } }) => (
      <>
        <p>{due.grade_name || "Grade not chosen"}</p>
        <p className="text-xs text-muted-foreground">
          {joinText(due.campus_name, due.academic_year_name)}
        </p>
      </>
    ),
  },
  {
    id: "fee",
    header: "Fee",
    cell: ({ row: { original: due } }) => (
      <div className="max-w-56">
        <p>{due.kind_label}</p>
        <p className="truncate text-xs text-muted-foreground">
          {due.lines.map(({ label }) => label).join(", ")}
        </p>
      </div>
    ),
  },
  {
    id: "amount",
    header: "Amount",
    cell: ({ row: { original: due } }) =>
      Number(due.amount) > 0 ? (
        <span className="text-sm font-semibold tabular-nums">
          {formatRupees(Number(due.amount))}
        </span>
      ) : (
        <Badge variant="warning">No fee plan</Badge>
      ),
  },
  {
    id: "since",
    header: "Waiting since",
    cell: ({ row: { original: due } }) => (
      <>
        <p>{formatDate(due.since)}</p>
        <p className="text-xs text-muted-foreground">{formatAge(due.since)}</p>
      </>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: due } }) =>
      due.is_rejected ? (
        <Badge variant="destructive">Receipt not accepted</Badge>
      ) : (
        <Badge variant="secondary">Not paid</Badge>
      ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row: { original: due } }) => {
      const amount = Number(due.amount);

      return amount > 0 ? (
        <SheetButton
          size="sm"
          title="Record a payment"
          description={joinText(
            due.child_name || due.reference,
            due.kind_label,
            formatRupees(amount),
          )}
          label="Record payment"
        >
          {(close) => (
            <DeskPaymentForm
              applicationId={due.id}
              stepId={due.step_id}
              amount={amount}
              onSaved={close}
            />
          )}
        </SheetButton>
      ) : (
        <span className="text-xs text-muted-foreground">
          Add a fee plan first
        </span>
      );
    },
  },
];
