import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import { Badge } from "@/components/ui/badge";
import type { VisitSlotType } from "@/lib/types";
import { STAGES } from "../../grades/_components/stages";
import VisitSlotActions from "./VisitSlotActions";
import { formatDay, formatTime } from "./time";

export const columns: DataTableColumn<VisitSlotType>[] = [
  {
    id: "when",
    header: "When",
    cell: ({ row: { original: slot } }) => (
      <>
        <p className="text-sm font-semibold">{formatDay(slot.date)}</p>
        <p className="text-xs text-muted-foreground">
          {formatTime(slot.start_time)} to{" "}
          {formatTime(slot.start_time, slot.duration_minutes)}
        </p>
      </>
    ),
  },
  {
    id: "where",
    header: "Where",
    cell: ({ row: { original: slot } }) => (
      <div className="max-w-52">
        <p className="truncate" title={slot.campus_name}>
          {slot.campus_name}
        </p>
        <p
          className="truncate text-xs text-muted-foreground"
          title={slot.gate_name}
        >
          {slot.gate_name}
        </p>
      </div>
    ),
  },
  {
    id: "hosts",
    header: "Hosted by",
    cell: ({ row: { original: slot } }) => (
      <p className="max-w-52 truncate" title={slot.host_names.join(", ")}>
        {slot.host_names.join(", ") || "Any counsellor"}
      </p>
    ),
  },
  {
    id: "stage",
    header: "Open to",
    cell: ({ row }) =>
      STAGES.find(({ value }) => value === row.original.stage)?.label ??
      "Every stage",
  },
  {
    id: "places",
    header: "Places",
    cell: ({ row: { original: slot } }) =>
      slot.booked >= slot.capacity ? (
        <Badge>Full, {slot.booked} booked</Badge>
      ) : (
        <Badge variant={slot.booked ? "secondary" : "outline"}>
          {slot.booked} of {slot.capacity} booked
        </Badge>
      ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <VisitSlotActions slot={row.original} />,
  },
];
