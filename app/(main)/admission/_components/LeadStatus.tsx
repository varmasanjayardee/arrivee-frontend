import { Badge } from "@/components/ui/badge";
import type { LeadType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatCount, formatDate, formatDateTime } from "./format";

const STATUS_VARIANTS = {
  new: "highlight",
  trying: "secondary",
  interested: "success",
  applying: "success",
  joined: "success",
  later: "warning",
  dropped: "outline",
} as const;

const HEATS = {
  hot: { label: "Hot", variant: "warning", dot: "text-destructive" },
  warm: { label: "Warm", variant: "secondary", dot: "text-highlight" },
  cool: { label: "Cool", variant: "outline", dot: "text-muted-foreground" },
} as const;

const isClosed = ({ status }: LeadType) =>
  status === "joined" || status === "dropped";

export function LeadStatusBadge({ lead }: { lead: LeadType }) {
  return (
    <Badge variant={STATUS_VARIANTS[lead.status]}>
      {lead.status === "dropped" && lead.drop_type_label
        ? `Dropped: ${lead.drop_type_label}`
        : lead.status_label}
    </Badge>
  );
}

export function LeadHeat({ lead }: { lead: LeadType }) {
  const { label, dot } = HEATS[lead.heat];

  return (
    <span
      title={`${lead.points} points`}
      className={cn("flex items-center gap-1.5 text-sm font-semibold", dot)}
    >
      <span className="size-2 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function LeadPoints({ lead }: { lead: LeadType }) {
  return (
    <span className="flex items-center gap-2">
      <span className="min-w-8 text-sm font-semibold tabular-nums">
        {lead.points}
      </span>
      {!isClosed(lead) && (
        <Badge variant={HEATS[lead.heat].variant}>
          {HEATS[lead.heat].label}
        </Badge>
      )}
    </span>
  );
}

export function NextCall({ lead }: { lead: LeadType }) {
  if (!lead.next_call_at || isClosed(lead)) {
    return <span className="text-muted-foreground">–</span>;
  }
  if (lead.status === "later" && !lead.overdue) {
    return `Look again ${formatDate(lead.next_call_at)}`;
  }
  const notes = [
    lead.overdue && "Overdue",
    lead.missed_calls > 0 && formatCount(lead.missed_calls, "missed call"),
  ].filter(Boolean);

  return (
    <>
      <p className={cn(lead.overdue && "font-semibold text-destructive")}>
        {formatDateTime(lead.next_call_at)}
      </p>
      <p className="text-xs text-muted-foreground">{notes.join(", ")}</p>
    </>
  );
}
