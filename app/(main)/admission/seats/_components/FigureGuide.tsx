import { CircleHelp } from "lucide-react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { BUCKETS, FIGURES } from "./figures";

export default function FigureGuide() {
  return (
    <SheetButton
      title="What each figure means"
      description="Your team types the seat figures. The student counts come from the applications and don't change seats left."
      label={<CircleHelp />}
      aria-label="What each figure means"
      variant="ghost"
      size="icon"
    >
      {() => (
        <dl className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6">
          {FIGURES.map(({ key, label, sign, meaning }) => (
            <div key={key}>
              <dt className="font-semibold">
                {sign > 0 ? "+" : "−"} {label}
              </dt>
              <dd className="text-muted-foreground">{meaning}</dd>
            </div>
          ))}
          <div className="border-y py-4">
            <dt className="font-semibold">= Seats left</dt>
            <dd className="text-muted-foreground">
              What is left after adding and taking away the figures above.
            </dd>
          </div>
          {BUCKETS.map(({ key, label, meaning }) => (
            <div key={key}>
              <dt className="font-semibold">{label}</dt>
              <dd className="text-muted-foreground">{meaning}</dd>
            </div>
          ))}
        </dl>
      )}
    </SheetButton>
  );
}
