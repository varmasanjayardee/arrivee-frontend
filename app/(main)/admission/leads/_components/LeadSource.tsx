import { useLeadOptions } from "@/hooks/use-lead-options";
import type { LeadFamilyType } from "@/lib/types";
import { formatAge } from "../../_components/format";

export default function LeadSource({ family }: { family: LeadFamilyType }) {
  const { data } = useLeadOptions();
  const source = data?.sources.find(({ value }) => value === family.lead.source);

  return (
    <>
      <p>{source?.label ?? "–"}</p>
      <p className="text-xs text-muted-foreground">
        {family.campus_name || "No campus"}, {formatAge(family.created_at)}
      </p>
    </>
  );
}
