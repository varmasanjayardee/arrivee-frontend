import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import { Badge } from "@/components/ui/badge";
import type { LeadFamilyType } from "@/lib/types";
import FamilyLink from "../../_components/FamilyLink";
import {
  LeadPoints,
  LeadStatusBadge,
  NextCall,
} from "../../_components/LeadStatus";
import LeadActions from "./LeadActions";
import LeadSource from "./LeadSource";
import { getFamilyName } from "./options";

export const columns: DataTableColumn<LeadFamilyType>[] = [
  {
    id: "family",
    header: "Family",
    accessorFn: ({ name, email, phone }) => `${name} ${email} ${phone}`,
    cell: ({ row: { original: family } }) => (
      <FamilyLink
        familyId={family.id}
        name={getFamilyName(family)}
        description={[family.phone, family.email].filter(Boolean).join(" · ")}
      />
    ),
  },
  {
    id: "points",
    header: "Points",
    cell: ({ row }) => <LeadPoints lead={row.original.lead} />,
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: family } }) => (
      <>
        <LeadStatusBadge lead={family.lead} />
        <p className="mt-1 text-xs text-muted-foreground">
          {family.lead.drop_reason || family.children[0]?.step}
        </p>
      </>
    ),
  },
  {
    id: "counsellor",
    header: "Counsellor",
    cell: ({ row }) =>
      row.original.lead.counsellor_name ? (
        <span className="text-sm font-semibold">
          {row.original.lead.counsellor_name}
        </span>
      ) : (
        <Badge variant="warning">Unassigned</Badge>
      ),
  },
  {
    id: "next-call",
    header: "Next call",
    cell: ({ row }) => <NextCall lead={row.original.lead} />,
  },
  {
    id: "source",
    header: "Source",
    cell: ({ row }) => <LeadSource family={row.original} />,
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <LeadActions family={row.original} />,
  },
];
