import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import { Badge } from "@/components/ui/badge";
import type { GradeType } from "@/lib/types";
import GradeActions from "./GradeActions";
import GradeOrder from "./GradeOrder";
import { STAGES } from "./stages";

export const columns: DataTableColumn<GradeType>[] = [
  {
    id: "grade",
    header: "Grade",
    cell: ({ row: { original: grade } }) => (
      <div className="max-w-60">
        <p className="truncate text-sm font-semibold" title={grade.name}>
          {grade.name}
        </p>
        {grade.label && grade.label !== grade.name && (
          <p
            className="truncate text-xs text-muted-foreground"
            title={grade.label}
          >
            {grade.label}
          </p>
        )}
      </div>
    ),
  },
  {
    id: "campus",
    header: "Campus",
    cell: ({ row }) => row.original.campus_name,
  },
  {
    id: "stage",
    header: "Stage",
    cell: ({ row }) =>
      STAGES.find(({ value }) => value === row.original.stage)?.label,
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: grade } }) => (
      <Badge variant={grade.is_active ? "secondary" : "outline"}>
        {grade.is_active ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <GradeActions grade={row.original} />,
  },
];

export const reorderColumns: DataTableColumn<GradeType>[] = [
  {
    id: "order",
    header: "Order",
    cell: ({ row, table }) => (
      <GradeOrder grade={row.original} grades={table.options.data} />
    ),
  },
  ...columns,
];
