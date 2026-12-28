import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Ellipsis,
  ListOrdered,
  Redo2,
  RotateCcw,
  Send,
  Undo2,
} from "lucide-react";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { publishJourneyMutationFn, updateJourneyMutationFn } from "@/lib/api";
import type { JourneyType } from "@/lib/types";
import InlineInput from "./InlineInput";
import { FIRST_STEP } from "./definition";
import { useJourney } from "./journey-store";
import { TEMPLATES } from "./templates";
import { toInput, useAutoSave } from "./use-auto-save";
import { useTemplates } from "./use-templates";

const MODES = [
  { value: "build", label: "Build" },
  { value: "preview", label: "Preview" },
];

function getStatus({ published, unpublished_changes }: JourneyType) {
  if (!published) return "Not published yet";
  return unpublished_changes
    ? `Changes since version ${published.number}`
    : `Version ${published.number} is live`;
}

function getProblems(error: Error) {
  const body = error.cause as { problems?: string[] } | undefined;
  return body?.problems ?? [error.message];
}

function TemplateMenu() {
  const { journey, edit, select, notify } = useJourney();
  const { loadTemplate } = useTemplates();
  const { mutate, isPending } = useMutation({
    mutationFn: loadTemplate,
    onSuccess: (loaded) => {
      const isReset = loaded.template === journey.template;
      const name = TEMPLATES.find(({ id }) => id === loaded.template)?.name;
      edit((draft) => Object.assign(draft, loaded));
      select({ stepId: FIRST_STEP });
      notify(`${isReset ? "Reset to" : "Switched to"} ${name}.`, true);
    },
    onError: (error) => notify(error.message),
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Templates and reset"
          />
        }
      >
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Template</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={journey.template}
            onValueChange={(id: string) => mutate(id)}
          >
            {TEMPLATES.map(({ id, name, hint }) => (
              <DropdownMenuRadioItem key={id} value={id} closeOnClick>
                <span>
                  <span className="block">{name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {hint}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => mutate(journey.template)}
        >
          <RotateCcw />
          Start the template again
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function BuilderBar({
  saved,
  onOpenRail,
}: {
  saved: JourneyType;
  onOpenRail: () => void;
}) {
  const { journey, past, future, mode, edit, undo, redo, setMode, notify } =
    useJourney();
  const [latest, setLatest] = useState(saved);
  const autoSave = useAutoSave(setLatest);
  const publish = useAdmissionMutation(
    // A new school publishes a draft that was never saved.
    async () => {
      await updateJourneyMutationFn(toInput(journey));
      return publishJourneyMutationFn();
    },
    (published) => {
      setLatest(published);
      notify(
        `Published version ${published.published?.number}. Families who start now get this journey.`,
      );
    },
  );
  const isLive = !!latest.published && !latest.unpublished_changes;

  return (
    <div className="sticky top-0 z-30 -mx-6 -mt-6 flex flex-col gap-3 border-b bg-background px-6 py-3">
      <h1 className="sr-only">Journey builder</h1>
      <div className="flex flex-wrap items-center gap-3">
        {mode === "build" && (
          <Button
            variant="outline"
            size="icon"
            aria-label="Show journey steps"
            className="md:hidden"
            onClick={onOpenRail}
          >
            <ListOrdered />
          </Button>
        )}
        <div className="-ml-2 min-w-0 flex-1 max-sm:hidden">
          <InlineInput
            aria-label="Journey name"
            value={journey.name}
            onChange={({ target }) =>
              edit((draft) => {
                draft.name = target.value;
              }, "name")
            }
            className="h-7 max-w-72 font-semibold"
          />
          <p role="status" className="px-2 text-xs text-muted-foreground">
            {autoSave.isSaving ? "Saving..." : getStatus(latest)}
          </p>
        </div>
        <SegmentedControl
          label="Mode"
          options={MODES}
          value={mode}
          onChange={(value) => setMode(value as typeof mode)}
        />
        <div className="ml-auto flex items-center gap-1 sm:flex-1 sm:justify-end">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            disabled={past.length === 0}
            onClick={undo}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Redo"
            title="Redo (Ctrl+Shift+Z)"
            disabled={future.length === 0}
            onClick={redo}
          >
            <Redo2 />
          </Button>
          <TemplateMenu />
          <Button
            className="ml-1"
            title={
              isLive
                ? "Families already have this version"
                : "Families who start from now on get this journey"
            }
            disabled={publish.isPending || autoSave.isSaving || isLive}
            onClick={() => publish.mutate()}
          >
            <Send />
            <span className="max-sm:sr-only">
              {publish.isPending ? "Publishing..." : "Publish"}
            </span>
          </Button>
        </div>
      </div>
      {autoSave.error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-sm text-destructive"
        >
          Not saved: {autoSave.error.message}
          <Button variant="outline" size="sm" onClick={autoSave.retry}>
            Try again
          </Button>
        </div>
      )}
      {publish.error && (
        <div role="alert" className="text-sm text-destructive">
          <p className="font-semibold">Not published yet</p>
          <ul className="list-disc pl-5">
            {getProblems(publish.error).map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
