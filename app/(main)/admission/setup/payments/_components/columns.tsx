import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import { Badge } from "@/components/ui/badge";
import type { CampusType } from "@/lib/types";
import PaymentSheet from "./PaymentSheet";

export const columns: DataTableColumn<CampusType>[] = [
  {
    id: "campus",
    header: "Campus",
    accessorFn: (campus) => `${campus.name} ${campus.address}`,
    cell: ({ row: { original: campus } }) => (
      <div className="max-w-72">
        <p className="truncate text-sm font-semibold" title={campus.name}>
          {campus.name}
        </p>
        <p
          className="truncate text-xs text-muted-foreground"
          title={campus.address}
        >
          {campus.address || "No address added"}
        </p>
      </div>
    ),
  },
  {
    id: "methods",
    header: "Families pay by",
    cell: ({ row }) =>
      row.original.payment_methods.join(", ") || "Nothing set up yet",
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: campus } }) =>
      campus.payment_methods.length > 0 ? (
        <Badge variant="secondary">Ready</Badge>
      ) : (
        <Badge variant="destructive">Can&apos;t pay yet</Badge>
      ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <PaymentSheet campus={row.original} />
      </div>
    ),
  },
];
