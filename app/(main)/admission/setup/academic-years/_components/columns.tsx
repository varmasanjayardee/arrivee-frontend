import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import { Badge } from "@/components/ui/badge";
import type { AcademicYearType } from "@/lib/types";
import AcademicYearActions from "./AcademicYearActions";

function formatDate(date: string) {
  return new Date(`${date}T00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const columns: DataTableColumn<AcademicYearType>[] = [
  {
    id: "year",
    header: "Academic year",
    cell: ({ row: { original: year } }) => (
      <div className="max-w-60">
        <p className="truncate text-sm font-semibold" title={year.name}>
          {year.name}
        </p>
        <p
          className="truncate text-xs text-muted-foreground"
          title={year.campus_name}
        >
          {year.campus_name}
        </p>
      </div>
    ),
  },
  {
    id: "dates",
    header: "Dates",
    cell: ({ row: { original: year } }) =>
      `${formatDate(year.from_date)} – ${formatDate(year.to_date)}`,
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: year } }) => (
      <Badge variant={year.is_active ? "secondary" : "outline"}>
        {year.is_active ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    id: "admission",
    header: "Admission",
    cell: ({ row: { original: year } }) => (
      <Badge variant={year.is_admission_closed ? "outline" : "secondary"}>
        {year.is_admission_closed ? "Closed" : "Open"}
      </Badge>
    ),
  },
  {
    id: "fee",
    header: "Application fee",
    cell: ({ row: { original: year } }) =>
      year.is_admission_fee_accepted ? "Accepted" : "Not accepted",
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <AcademicYearActions year={row.original} />,
  },
];
