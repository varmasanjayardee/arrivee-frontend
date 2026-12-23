import type { ScoreType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getScoreBand } from "./score";

export default function ScoreRing({
  score,
  className,
}: {
  score: ScoreType;
  className: string;
}) {
  const value = score.calibrating ? null : score.value;
  const { label, color } = getScoreBand(score);

  return (
    <span
      role="img"
      aria-label={
        value === null
          ? "Score calibrating"
          : `Score ${value} out of 100, ${label}`
      }
      className={cn(
        "relative flex shrink-0 items-center justify-center font-semibold tabular-nums",
        className,
      )}
    >
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          strokeWidth="3.5"
          className="stroke-secondary"
        />
        {!!value && (
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${value} 100`}
            className={color}
          />
        )}
      </svg>
      {value ?? "–"}
    </span>
  );
}
