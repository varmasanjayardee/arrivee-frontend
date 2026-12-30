import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createStep, findStep, insertReadyStep } from "./definition";
import { useJourney } from "./journey-store";
import { buildReadySteps } from "./templates";
import { useTemplates } from "./use-templates";

function ReadyStepItems({
  onAdd,
  onPick,
}: {
  onAdd: (id: string) => void;
  onPick: (id: string) => void;
}) {
  const { journey } = useJourney();
  const [readySteps] = useState(() =>
    buildReadySteps({ name: "", campuses: [], grades: [] }),
  );

  return readySteps.map(({ id, title }) => {
    const added = findStep(journey, id);
    return (
      <DropdownMenuItem
        key={id}
        onClick={() => (added ? onPick(id) : onAdd(id))}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">
            {added?.title || title}
          </span>
          <span className="block text-xs text-muted-foreground">
            {id}
            {added && !added.enabled && ", turned off"}
          </span>
        </span>
        {added && (
          <>
            <Check className="text-primary" />
            <span className="sr-only">Already in the journey</span>
          </>
        )}
      </DropdownMenuItem>
    );
  });
}

export default function StepMenu({
  stageId,
  onPick,
}: {
  stageId: string;
  onPick: (stepId: string) => void;
}) {
  const { edit, notify } = useJourney();
  const { loadReadySteps } = useTemplates();
  const { mutate, isPending } = useMutation({
    mutationFn: async (id: string) => ({ id, ready: await loadReadySteps() }),
    onSuccess: ({ id, ready }) => {
      edit((draft) => insertReadyStep(draft, ready, id, stageId));
      onPick(id);
      notify(`Added ${ready.find((step) => step.id === id)?.title}.`, true);
    },
    onError: (error) => notify(error.message),
  });

  function addEmptyStep() {
    const step = createStep({ stage: stageId });
    edit((draft) => {
      draft.steps.push(step);
    });
    onPick(step.id);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        <Plus /> {isPending ? "Adding..." : "Add step"}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">
        <DropdownMenuGroup className="max-h-[min(28rem,calc(var(--available-height)-4rem))] overflow-y-auto">
          <DropdownMenuLabel>Ready-made steps</DropdownMenuLabel>
          <ReadyStepItems onAdd={mutate} onPick={onPick} />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="font-semibold" onClick={addEmptyStep}>
          <Plus /> Add other step
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
