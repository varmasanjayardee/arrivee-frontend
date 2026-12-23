import { useState } from "react";
import { Check } from "lucide-react";
import type { ApplicationDetailType, JourneyStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDate } from "../../../_components/format";
import ChildControls from "./ChildControls";
import StepPanel from "./StepPanel";
import {
  getProgress,
  getSteps,
  getStepState,
  isWaitingForReview,
} from "./steps";

const STATE_LABELS = {
  done: "Done",
  skipped: "Skipped",
  submitted: "To check",
  now: "Now",
  todo: "",
};

const STATE_CLASSES = {
  done: "border-highlight bg-highlight text-background",
  skipped: "border-border bg-secondary text-muted-foreground",
  submitted: "border-warning bg-card text-warning",
  now: "border-highlight bg-card text-highlight",
  todo: "border-dashed border-border bg-card text-muted-foreground",
};

function StepButton({
  application,
  step,
  index,
  isPicked,
  onClick,
}: {
  application: ApplicationDetailType;
  step: JourneyStep;
  index: number;
  isPicked: boolean;
  onClick: () => void;
}) {
  const state = getStepState(application, step);
  const completedAt = getProgress(application, step.id)?.completed_at;

  return (
    <button
      type="button"
      aria-pressed={isPicked}
      onClick={onClick}
      className="group/step flex w-full cursor-pointer flex-col items-center gap-1 px-1 text-center text-xs outline-none"
    >
      <span
        className={cn(
          "relative z-10 flex size-8 items-center justify-center rounded-full border-2 font-bold tabular-nums",
          STATE_CLASSES[state],
        )}
      >
        {state === "done" ? <Check className="size-4" /> : index + 1}
        {isWaitingForReview(application, step.id) && (
          <span
            role="img"
            aria-label="Something to check"
            className="absolute -top-1 -right-1 size-2.5 rounded-full bg-warning"
          />
        )}
      </span>
      <span
        className={cn(
          "font-medium group-hover/step:underline group-focus-visible/step:underline",
          isPicked && "font-bold text-highlight",
        )}
      >
        {step.title}
      </span>
      <span className="text-muted-foreground">
        {state === "done" && completedAt
          ? formatDate(completedAt, { day: "numeric", month: "short" })
          : STATE_LABELS[state]}
      </span>
    </button>
  );
}

export default function Journey({
  application,
}: {
  application: ApplicationDetailType;
}) {
  const steps = getSteps(application);
  const [picked, setPicked] = useState(application.current_step);
  const index = steps.findIndex(({ id }) => id === picked);
  const step = steps.at(index);

  return (
    <section className="rounded-xl border bg-card text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
        <h2 className="text-base font-semibold">
          {application.child_name || "This child"}&apos;s journey
        </h2>
        <ChildControls application={application} />
      </div>
      <ol className="flex overflow-x-auto px-4 py-5">
        {steps.map((item, itemIndex) => (
          <li
            key={item.id}
            className={cn(
              "relative min-w-24 flex-1",
              itemIndex < steps.length - 1 &&
                "before:absolute before:top-4 before:left-1/2 before:h-0.5 before:w-full before:bg-border",
              ["done", "skipped"].includes(getStepState(application, item)) &&
                "before:bg-highlight",
            )}
          >
            <StepButton
              application={application}
              step={item}
              index={itemIndex}
              isPicked={item === step}
              onClick={() => setPicked(item.id)}
            />
          </li>
        ))}
      </ol>
      {step && (
        <StepPanel
          key={step.id}
          application={application}
          step={step}
          number={steps.indexOf(step) + 1}
        />
      )}
    </section>
  );
}
