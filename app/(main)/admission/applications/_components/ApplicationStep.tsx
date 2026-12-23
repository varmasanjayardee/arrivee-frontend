import { useJourneyStages } from "@/hooks/use-journey-stages";
import type { ApplicationType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatShare } from "../../_components/format";

export default function ApplicationStep({
  application: { current_step },
}: {
  application: ApplicationType;
}) {
  const { data } = useJourneyStages();
  const steps = data?.flatMap(({ steps }) => steps) ?? [];
  const index = steps.findIndex(({ id }) => id === current_step);
  const reached = current_step ? index : steps.length;

  return (
    <>
      <span aria-hidden className="flex gap-0.75">
        {steps.map(({ id }, position) => (
          <span
            key={id}
            className={cn(
              "h-1.25 w-2.25 rounded-full bg-border",
              position < reached && "bg-foreground",
              position === reached && "bg-chart-2",
            )}
          />
        ))}
      </span>
      <p
        title={`${formatShare(Math.max(reached, 0), steps.length)} steps done`}
        className="mt-1.5 text-xs font-semibold"
      >
        {index >= 0
          ? `${index + 1} ${steps[index].title}`
          : current_step || "All steps done"}
      </p>
    </>
  );
}
