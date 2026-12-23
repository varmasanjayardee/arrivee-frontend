import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import type { ApplicationType } from "@/lib/types";
import ApplicationStatus from "../../_components/ApplicationStatus";
import FamilyLink from "../../_components/FamilyLink";
import { formatAge, formatDate } from "../../_components/format";
import ApplicationStep from "./ApplicationStep";

export const columns: DataTableColumn<ApplicationType>[] = [
  {
    id: "child",
    header: "Child",
    cell: ({ row: { original: application } }) => (
      <FamilyLink
        familyId={application.family}
        childId={application.id}
        name={application.child_name || "Child not named yet"}
        description={application.reference}
      />
    ),
  },
  {
    id: "family",
    header: "Family",
    cell: ({ row: { original: application } }) => (
      <div className="max-w-52">
        <p className="truncate">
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
    cell: ({ row }) => <ApplicationStatus application={row.original} />,
  },
  {
    id: "started",
    header: "Started",
    cell: ({ row: { original: application } }) => (
      <>
        <p>{formatDate(application.created_at)}</p>
        <p className="text-xs text-muted-foreground">
          {formatAge(application.created_at)}
        </p>
      </>
    ),
  },
];
