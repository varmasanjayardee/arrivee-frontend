import type { ComponentProps, ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ApplicationType } from "@/lib/types";
import ApplicationStatus from "../../_components/ApplicationStatus";
import { formatDate, formatDateTime } from "../../_components/format";

const MAX_CHIPS = 3;

type Chip = {
  text: string;
  hint?: string;
  variant: ComponentProps<typeof Badge>["variant"];
};

function Hint({ text, children }: { text?: string; children: ReactNode }) {
  if (!text) return children;
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>
        {children}
      </TooltipTrigger>
      <TooltipContent className="whitespace-pre-wrap">{text}</TooltipContent>
    </Tooltip>
  );
}

export default function ApplicationChips({
  application,
}: {
  application: ApplicationType;
}) {
  const { receipt_pending, fee_paid, remark, remark_message, visit_at, risks } =
    application;
  const candidates: (Chip | false | "" | null)[] = [
    ...risks.map(({ level, text }): Chip => ({
      text,
      variant: level === "bad" ? "destructive" : "warning",
    })),
    receipt_pending && {
      text: "Receipt to check",
      variant: "warning",
    },
    remark && { text: remark, hint: remark_message, variant: "highlight" },
    visit_at && {
      text: `Visit ${formatDate(visit_at, { day: "numeric", month: "short" })}`,
      hint: formatDateTime(visit_at),
      variant: "secondary",
    },
    fee_paid && { text: "Fee paid", variant: "success" },
  ];
  const chips = candidates.filter((chip) => !!chip);
  const hidden = chips.slice(MAX_CHIPS);

  return (
    <div className="flex max-w-64 flex-wrap gap-1">
      <ApplicationStatus application={application} />
      {chips.slice(0, MAX_CHIPS).map(({ text, hint, variant }) => (
        <Hint key={text} text={hint}>
          <Badge variant={variant} className="max-w-40">
            <span className="truncate">{text}</span>
          </Badge>
        </Hint>
      ))}
      {hidden.length > 0 && (
        <Hint text={hidden.map(({ text }) => text).join("\n")}>
          <Badge variant="outline">+{hidden.length}</Badge>
        </Hint>
      )}
    </div>
  );
}
