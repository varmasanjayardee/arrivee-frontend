import { Switch } from "@/components/ui/switch";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { updateLeadSettingsMutationFn } from "@/lib/api";
import type { LeadReportType } from "@/lib/types";
import { cn } from "@/lib/utils";
import ReportTable from "../../../_components/ReportTable";
import Section from "../../../_components/Section";
import { getShare } from "./share";

function formatMinutes(minutes: number | null) {
  if (minutes === null) return "–";
  if (minutes < 60) return `${Math.round(minutes)} min`;
  return minutes < 24 * 60
    ? `${Math.round(minutes / 60)} h`
    : `${Math.round(minutes / (24 * 60))} d`;
}

export default function CounsellorReport({
  counsellors,
  isAdmin,
  away,
}: Pick<LeadReportType, "counsellors"> & {
  isAdmin: boolean;
  away?: number[];
}) {
  const { mutate, isPending, error } = useAdmissionMutation(
    updateLeadSettingsMutationFn,
  );

  function handleTakingLeads(id: number, isTaking: boolean) {
    if (!away) return;
    mutate({
      away: isTaking ? away.filter((other) => other !== id) : [...away, id],
    });
  }

  return (
    <Section
      title="Counsellors"
      description={
        !counsellors.length
          ? "Add counsellors under Your school."
          : isAdmin
            ? "New leads go to whoever has the fewest open leads at the campus. Turn someone off while they are away; their current leads stay with them."
            : undefined
      }
    >
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      {counsellors.length > 0 && (
        <ReportTable
          head={[
            "Counsellor",
            "Open",
            "First call after",
            "Overdue",
            "Interested",
            "Joined",
            ...(isAdmin ? ["Taking new leads"] : []),
          ]}
          rows={counsellors.map((counsellor) => ({
            key: String(counsellor.id),
            cells: [
              <div key="name">
                <p className="text-sm font-semibold">{counsellor.name}</p>
                <p className="text-xs text-muted-foreground">
                  {counsellor.campus_name}
                </p>
              </div>,
              counsellor.open,
              formatMinutes(counsellor.first_call_minutes),
              <span
                key="overdue"
                className={cn(
                  counsellor.overdue > 0 && "font-semibold text-destructive",
                )}
              >
                {counsellor.overdue}
              </span>,
              getShare(counsellor, "interested"),
              getShare(counsellor, "joined"),
              ...(isAdmin
                ? [
                    <Switch
                      key="away"
                      aria-label={`${counsellor.name} takes new leads`}
                      checked={!away?.includes(counsellor.id)}
                      disabled={!away || isPending}
                      onCheckedChange={(isTaking) =>
                        handleTakingLeads(counsellor.id, isTaking)
                      }
                    />,
                  ]
                : []),
            ],
          }))}
        />
      )}
    </Section>
  );
}
