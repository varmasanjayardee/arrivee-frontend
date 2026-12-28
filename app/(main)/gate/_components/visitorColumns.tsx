import Link from "next/link";
import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import type { DeskVisitType } from "@/lib/types";
import { joinText } from "../../admission/_components/format";
import WatchFlag from "../../reception/_components/WatchFlag";
import VisitStatus from "./VisitStatus";
import { formatVisitTime } from "./visit";

function VisitorCell({ visit }: { visit: DeskVisitType }) {
  const area = useDeskArea();

  return (
    <div className="flex max-w-80 min-w-0 items-center gap-3">
      <UserAvatar name={visit.name} photoUrl={visit.photo || null} />
      <div className="min-w-0">
        <Link
          href={`/${area}/visitors/${visit.id}`}
          className="block truncate text-sm font-semibold outline-none hover:underline focus-visible:underline"
        >
          {visit.name}
        </Link>
        <p className="truncate text-xs text-muted-foreground">
          {joinText(visit.phone_number, visit.company)}
        </p>
      </div>
      <WatchFlag reason={visit.watch} />
    </div>
  );
}

export const columns: DataTableColumn<DeskVisitType>[] = [
  {
    id: "visitor",
    header: "Visitor",
    cell: ({ row }) => <VisitorCell visit={row.original} />,
  },
  {
    id: "purpose",
    header: "Purpose",
    cell: ({ row: { original: visit } }) => (
      <>
        <p>{visit.purpose_label}</p>
        <p className="text-xs text-muted-foreground">
          {visit.child_name
            ? `About ${visit.child_name}`
            : visit.host_name && `Meeting ${visit.host_name}`}
        </p>
      </>
    ),
  },
  {
    id: "when",
    header: "When",
    cell: ({ row: { original: visit } }) => (
      <>
        <p>{formatVisitTime(visit.expected_at)}</p>
        <p className="text-xs text-muted-foreground">
          {joinText(visit.gate_name, `Pass ${visit.pass_code}`)}
        </p>
      </>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <VisitStatus visit={row.original} />,
  },
];
