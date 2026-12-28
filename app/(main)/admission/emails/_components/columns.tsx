import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import type { EmailType } from "@/lib/types";
import EmailSheet from "../../_components/EmailSheet";
import EmailStatus, { getEmailTime } from "../../_components/EmailStatus";
import FamilyLink from "../../_components/FamilyLink";

export const columns: DataTableColumn<EmailType>[] = [
  {
    id: "email",
    header: "Message",
    cell: ({ row }) => <EmailSheet email={row.original} />,
  },
  {
    id: "family",
    header: "Family",
    cell: ({ row: { original: email } }) => (
      <FamilyLink
        familyId={email.family}
        childId={email.application}
        name={email.family_name}
        description={
          email.child_name ? (
            <span className="text-sm font-semibold text-foreground">
              {email.child_name}
            </span>
          ) : (
            email.to
          )
        }
      />
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: email } }) => (
      <>
        <EmailStatus email={email} />
        <p
          title={email.error}
          className="mt-1 max-w-60 truncate text-xs text-muted-foreground"
        >
          {email.error}
        </p>
      </>
    ),
  },
  {
    id: "when",
    header: "When",
    cell: ({ row }) => getEmailTime(row.original),
  },
];
