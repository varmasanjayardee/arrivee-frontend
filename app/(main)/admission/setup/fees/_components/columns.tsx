import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import type { FeePlanType } from "@/lib/types";
import FeePlanActions from "./FeePlanActions";
import { formatRupees, getTotal } from "./fees";

export const columns: DataTableColumn<FeePlanType>[] = [
  {
    id: "plan",
    header: "Plan",
    cell: ({ row: { original: plan } }) => (
      <div className="max-w-60">
        <p className="truncate text-sm font-semibold" title={plan.campus_name}>
          {plan.campus_name}
        </p>
        <p className="text-xs text-muted-foreground">
          {plan.academic_year_name}
        </p>
      </div>
    ),
  },
  {
    id: "fee",
    header: "Fee",
    cell: ({ row }) => row.original.kind_label,
  },
  {
    id: "grades",
    header: "Grades",
    cell: ({ row: { original: plan } }) => (
      <p className="max-w-52 truncate" title={plan.grade_names.join(", ")}>
        {plan.grade_names.join(", ") || "Every grade"}
      </p>
    ),
  },
  {
    id: "lines",
    header: "Lines",
    cell: ({ row }) => row.original.items.length,
  },
  {
    id: "total",
    header: "Total",
    cell: ({ row: { original: plan } }) => (
      <span className="text-sm font-semibold tabular-nums">
        {formatRupees(getTotal(plan.items, plan.terms_per_year))}
      </span>
    ),
  },
  {
    id: "updated",
    header: "Updated",
    cell: ({ row }) =>
      new Date(row.original.updated_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <FeePlanActions plan={row.original} />,
  },
];
