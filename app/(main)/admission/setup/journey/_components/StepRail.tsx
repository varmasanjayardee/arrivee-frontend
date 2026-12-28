import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { JourneyDefinition } from "@/lib/types";
import { cn } from "@/lib/utils";
import DropLine from "./DropLine";
import { OWNERS } from "./field-types";
import InlineInput from "./InlineInput";
import {
  countOf,
  createId,
  createStep,
  FIRST_STEP,
  getFields,
  placeStep,
  removeSteps,
} from "./definition";
import { useJourney, useSelectedStep } from "./journey-store";
import { getDragProps, useDropList } from "./use-drop-list";

function StageSteps({
  stage,
  onPick,
}: {
  stage: JourneyDefinition["stages"][number];
  onPick?: () => void;
}) {
  const { journey, edit, select, notify } = useJourney();
  const { steps: allSteps, step: selected } = useSelectedStep();
  const steps = journey.steps.filter((step) => step.stage === stage.id);
  const drop = useDropList(["step"], (drag, index) => {
    if (drag.kind !== "step") return;
    edit((draft) => placeStep(draft, drag.id, stage.id, index));
  });

  function pick(stepId: string) {
    select({ stepId });
    onPick?.();
  }

  function addStep() {
    const step = createStep({ stage: stage.id });
    edit((draft) => {
      draft.steps.push(step);
    });
    pick(step.id);
  }

  function removeStage() {
    const locked = steps.find(({ lock }) => lock);
    if (locked) {
      return notify(
        `${stage.label} holds ${locked.title}, which every journey needs. Move it to another stage first.`,
      );
    }
    edit((draft) => {
      draft.stages = draft.stages.filter(({ id }) => id !== stage.id);
      removeSteps(
        draft,
        steps.map(({ id }) => id),
      );
    });
    if (steps.includes(selected)) select({ stepId: FIRST_STEP });
    notify(
      `Removed ${stage.label || "the stage"}${steps.length ? ` and its ${countOf(steps.length, "step")}` : ""}.`,
      true,
    );
  }

  return (
    <section aria-label={stage.label} className="group/stage">
      <div className="flex items-center gap-1">
        <InlineInput
          aria-label="Stage name"
          placeholder="Stage name"
          value={stage.label}
          onChange={({ target }) =>
            edit((draft) => {
              draft.stages.find(({ id }) => id === stage.id)!.label =
                target.value;
            }, `stage-${stage.id}`)
          }
          className="h-8 font-semibold text-muted-foreground"
        />
        {journey.stages.length > 1 && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove stage ${stage.label}`}
            title="Remove stage"
            className="opacity-0 group-hover/stage:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
            onClick={removeStage}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      <ol
        {...drop.getListProps(steps.length)}
        className="relative min-h-4 before:absolute before:inset-y-6 before:left-6 before:w-px before:bg-border"
      >
        {steps.map((step, index) => {
          const isSelected = step.id === selected.id;
          const count = getFields(step).filter(
            ({ type }) => type !== "note",
          ).length;
          return (
            <li
              key={step.id}
              {...drop.getItemProps(index)}
              {...getDragProps({ kind: "step", id: step.id })}
              className="relative"
            >
              {drop.dropIndex === index && <DropLine />}
              <button
                type="button"
                aria-current={isSelected ? "step" : undefined}
                onClick={() => pick(step.id)}
                className={cn(
                  "flex w-full cursor-grab items-center gap-3 rounded-lg p-2 text-left outline-none hover:bg-muted focus-visible:bg-muted active:cursor-grabbing",
                  isSelected && "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "relative flex size-8 shrink-0 items-center justify-center rounded-full border bg-card text-xs font-semibold tabular-nums",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {allSteps.indexOf(step) + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-sm font-semibold",
                      !step.enabled && "text-muted-foreground line-through",
                    )}
                  >
                    {step.title || "Untitled step"}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {step.enabled
                      ? `${OWNERS[step.owner].label}, ${countOf(count, "field")}`
                      : "Off, families skip it"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {drop.dropIndex === steps.length && (
          <li className="relative h-2">
            <DropLine />
          </li>
        )}
      </ol>
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={addStep}
      >
        <Plus /> Add step
      </Button>
    </section>
  );
}

export default function StepRail({ onPick }: { onPick?: () => void }) {
  const { journey, edit } = useJourney();
  const count = journey.steps.filter(({ enabled }) => enabled).length;

  return (
    <nav aria-label="Journey steps" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between px-2 pt-2">
        <h2 className="card-label">Journey</h2>
        <span className="text-xs text-muted-foreground">
          {count} of {journey.steps.length} steps on
        </span>
      </div>
      {journey.stages.map((stage) => (
        <StageSteps key={stage.id} stage={stage} onPick={onPick} />
      ))}
      <Button
        variant="outline"
        size="sm"
        className="border-dashed"
        onClick={() =>
          edit((draft) => {
            draft.stages.push({ id: createId(), label: "New stage" });
          })
        }
      >
        <Plus /> Add stage
      </Button>
    </nav>
  );
}
