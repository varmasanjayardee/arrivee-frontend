import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import type { ApplicationType } from "@/lib/types";
import { formatAge, formatDate, getDaysSince } from "../../_components/format";
import ApplicationActions from "./ApplicationActions";
import ApplicationChips from "./ApplicationChips";
import ApplicationStep from "./ApplicationStep";
import PendingWith from "./PendingWith";

export const columns: DataTableColumn<ApplicationType>[] = [
  {
    id: "child",
    header: "Child",
    cell: ({ row: { original: application } }) => (
      <div className="flex max-w-72 min-w-0 items-center gap-3">
        <UserAvatar name={application.child_name} photoUrl={null} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {application.child_name || "Child not named yet"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {application.reference}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "family",
    header: "Parent",
    cell: ({ row: { original: application } }) => (
      <div className="max-w-52">
        <p className="truncate text-sm font-semibold">
          {application.family_name || application.family_email}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {application.family_phone || application.family_email}
        </p>
      </div>
    ),
  },
  {
    id: "class",
    header: "Class",
    cell: ({ row: { original: application } }) => (
      <>
        <p>{application.grade_name || "Grade not chosen"}</p>
        <p className="text-xs text-muted-foreground">
          {[application.campus_name, application.academic_year_name]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </>
    ),
  },
  {
    id: "step",
    header: "Step",
    cell: ({ row }) => <ApplicationStep application={row.original} />,
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <ApplicationChips application={row.original} />,
  },
  {
    id: "days",
    header: "Days at step",
    cell: ({ row: { original: application } }) => (
      <>
        <p
          title={`Since ${formatDate(application.step_since)}`}
          className="text-sm font-semibold tabular-nums"
        >
          {getDaysSince(application.step_since)}
        </p>
        <p className="text-xs text-muted-foreground">
          Active {formatAge(application.last_activity).toLowerCase()}
        </p>
      </>
    ),
  },
  {
    id: "pending",
    header: "Pending with",
    cell: ({ row }) => <PendingWith application={row.original} />,
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <ApplicationActions application={row.original} />,
  },
];
