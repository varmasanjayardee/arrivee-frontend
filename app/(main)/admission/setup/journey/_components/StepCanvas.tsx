import { Plus, Settings2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { JourneyStep } from "@/lib/types";
import DropLine from "./DropLine";
import FieldTray from "./FieldTray";
import { OWNERS } from "./field-types";
import InlineInput from "./InlineInput";
import {
  createSection,
  findField,
  findSection,
  findStep,
  relocate,
} from "./definition";
import { useJourney, useSelectedStep } from "./journey-store";
import SectionCard from "./SectionCard";
import StepGaps from "./StepGaps";
import { useDropList } from "./use-drop-list";

const OWNER_NOTES = {
  family: "",
  admissions:
    "Families see this step as a status. The admissions team fills in the form below.",
  auto: "Nothing is needed from anyone here. This step completes on its own.",
};

export default function StepCanvas() {
  const { journey, selection, edit, select, openSettings } = useJourney();
  const { steps, index, step } = useSelectedStep();
  const { sectionId, fieldId } = selection;
  const found = fieldId ? findField(journey, step.id, fieldId) : undefined;
  const target =
    found?.section ??
    step.sections.find(({ id }) => id === sectionId) ??
    step.sections.at(-1);

  const drop = useDropList(["section"], (drag, dropIndex) => {
    if (drag.kind !== "section") return;
    edit((draft) => {
      const { sections } = findStep(draft, step.id)!;
      const section = findSection(draft, step.id, drag.id);
      if (section) relocate(sections, sections, section, dropIndex);
    });
  });

  const changeStep = (changes: Partial<JourneyStep>, key: string) =>
    edit(
      (draft) => Object.assign(findStep(draft, step.id)!, changes),
      `${key}-${step.id}`,
    );

  function addSection() {
    const section = createSection("New section");
    edit((draft) => {
      findStep(draft, step.id)!.sections.push(section);
    });
    select({ stepId: step.id, sectionId: section.id });
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="-ml-2 min-w-0 flex-1 basis-72">
          <div className="flex flex-wrap items-center gap-2 px-2 text-sm text-muted-foreground">
            Step {index + 1} of {steps.length},{" "}
            {journey.stages.find(({ id }) => id === step.stage)?.label}
            <Badge variant="outline">{OWNERS[step.owner].label}</Badge>
            {!step.enabled && (
              <Badge variant="warning">Hidden from families</Badge>
            )}
            {step.skippable && <Badge variant="outline">Can be skipped</Badge>}
          </div>
          <InlineInput
            aria-label="Step name"
            value={step.title}
            onChange={({ target }) =>
              changeStep({ title: target.value }, "title")
            }
            className="mt-1 h-11 text-2xl font-semibold md:text-2xl"
          />
          <InlineInput
            aria-label="Step description"
            placeholder="Describe this step for families"
            value={step.desc}
            onChange={({ target }) =>
              changeStep({ desc: target.value }, "desc")
            }
            className="h-8 text-muted-foreground"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => openSettings({ stepId: step.id })}
        >
          <Settings2 /> Step settings
        </Button>
      </header>

      {OWNER_NOTES[step.owner] && (
        <p className="rounded-xl border bg-muted px-4 py-3 text-sm text-muted-foreground">
          {OWNER_NOTES[step.owner]}
        </p>
      )}
      <StepGaps step={step} />

      <ol
        {...drop.getListProps(step.sections.length)}
        className="flex flex-col gap-4"
      >
        {step.sections.map((section, sectionIndex) => (
          <SectionCard
            key={section.id}
            step={step}
            section={section}
            index={sectionIndex}
            sectionDrop={drop}
          />
        ))}
        {drop.dropIndex === step.sections.length && (
          <li className="relative h-1">
            <DropLine />
          </li>
        )}
      </ol>
      <Button
        variant="outline"
        className="h-11 rounded-xl border-dashed text-muted-foreground"
        onClick={addSection}
      >
        <Plus /> Add section
      </Button>
      <FieldTray
        step={step}
        section={target}
        index={found && found.section.fields.indexOf(found.field) + 1}
      />
    </div>
  );
}
