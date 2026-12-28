import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import { Badge } from "@/components/ui/badge";
import type { VisitType } from "@/lib/types";
import FamilyLink from "../../_components/FamilyLink";
import { formatClock } from "../../_components/format";
import VisitActions from "./VisitActions";
import { VISIT_STATUSES } from "./status";

export const columns: DataTableColumn<VisitType>[] = [
  {
    id: "time",
    header: "Time",
    cell: ({ row }) => (
      <span className="text-sm font-semibold tabular-nums">
        {formatClock(row.original.expected_at)}
      </span>
    ),
  },
  {
    id: "family",
    header: "Family",
    accessorFn: ({ child_name, name, phone_number }) =>
      `${child_name} ${name} ${phone_number}`,
    cell: ({ row: { original: visit } }) =>
      visit.family ? (
        <FamilyLink
          familyId={visit.family}
          childId={visit.application}
          name={visit.child_name || visit.name}
          description={
            <>
              {visit.child_name && visit.name && (
                <>
                  <span className="text-sm font-semibold text-foreground">
                    {visit.name}
                  </span>
                  {visit.phone_number && " · "}
                </>
              )}
              {visit.phone_number}
            </>
          }
        />
      ) : (
        <>
          <p className="text-sm font-semibold">{visit.name}</p>
          <p className="text-xs text-muted-foreground">{visit.phone_number}</p>
        </>
      ),
  },
  {
    id: "gate",
    header: "Gate",
    cell: ({ row }) => row.original.gate_name || "Any gate",
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: visit } }) => (
      <Badge variant={VISIT_STATUSES[visit.status]?.variant ?? "secondary"}>
        {visit.status_label}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <VisitActions visit={row.original} />,
  },
];
