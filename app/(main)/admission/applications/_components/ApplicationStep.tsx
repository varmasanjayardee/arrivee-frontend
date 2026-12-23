import { useJourneyStages } from "@/hooks/use-journey-stages";
import type { ApplicationType } from "@/lib/types";

export default function ApplicationStep({
  application: { status, current_step },
}: {
  application: ApplicationType;
}) {
  const { data } = useJourneyStages();

  if (status !== "in_progress") {
    return <span className="text-muted-foreground">–</span>;
  }
  return (
    data
      ?.flatMap(({ steps }) => steps)
      .find(({ id }) => id === current_step)?.title ??
    (current_step || "All steps done")
  );
}
