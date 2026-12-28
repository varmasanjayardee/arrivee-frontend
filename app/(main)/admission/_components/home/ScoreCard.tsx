import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import type { CampusMetricsType, ScoreType } from "@/lib/types";
import Section from "../Section";
import { formatShare } from "../format";
import ScoreRing from "./ScoreRing";
import { getScoreBand } from "./score";

export default function ScoreCard({
  score,
  campuses = [],
  children,
}: {
  score: ScoreType;
  campuses?: CampusMetricsType[];
  children?: ReactNode;
}) {
  const band = getScoreBand(score);

  return (
    <Section
      title="Score"
      description={`Pending with the school: ${formatShare(score.pending, score.of)}`}
    >
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex flex-col items-center gap-3">
          <ScoreRing score={score} className="size-32 text-2xl" />
          <Badge variant={band.variant}>{band.label}</Badge>
        </div>
        <ul className="min-w-48 flex-1 divide-y">
          {score.owners.map((owner) => (
            <li key={owner.label} className="flex justify-between gap-3 py-2">
              <span className="truncate">{owner.label}</span>
              <span className="text-sm font-semibold tabular-nums">
                {owner.n}
              </span>
            </li>
          ))}
          {children}
          {!children && score.owners.length === 0 && (
            <li className="py-2 text-muted-foreground">
              Nothing is waiting on the school.
            </li>
          )}
        </ul>
      </div>
      {campuses.length > 0 && (
        <ul className="flex flex-wrap gap-4 border-t pt-4">
          {campuses.map((campus) => (
            <li key={campus.campus_id} className="flex items-center gap-2">
              <ScoreRing score={campus.score} className="size-10 text-xs" />
              <div>
                <p className="font-semibold">{campus.name}</p>
                <p className="text-xs text-muted-foreground">
                  {campus.score.calibrating
                    ? "Calibrating"
                    : `${campus.score.pending} pending`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
