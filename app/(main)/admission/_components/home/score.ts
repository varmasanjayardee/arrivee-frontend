import type { ScoreType } from "@/lib/types";

export function getScoreBand({ calibrating, value }: ScoreType) {
  if (calibrating || value === null)
    return {
      label: "Calibrating",
      variant: "secondary",
      color: "text-muted-foreground",
    } as const;
  if (value >= 85)
    return { label: "Good", variant: "success", color: "text-success" } as const;
  if (value >= 60)
    return {
      label: "Average",
      variant: "warning",
      color: "text-warning",
    } as const;
  return {
    label: "Low",
    variant: "destructive",
    color: "text-destructive",
  } as const;
}
