import { GripVertical, Repeat, Settings2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { JourneySection, JourneyStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import DropLine from "./DropLine";
import FieldCard from "./FieldCard";
import InlineInput from "./InlineInput";
import {
  countOf,
  findField,
  findSection,
  findStep,
  getLinkedField,
  relocate,
} from "./definition";
import { useJourney } from "./journey-store";
import { getDragProps, useDropList, type DropList } from "./use-drop-list";

export function useDeleteSection(step: JourneyStep, section: JourneySection) {
  const { edit, select, closeSettings, notify } = useJourney();
  const { id, title, fields } = section;

  return () => {
    const linked = getLinkedField(section);
    if (linked) {
      return notify(
        `${title} holds ${linked.label}, which every journey needs. Move it to another section first.`,
      );
    }
    edit((draft) => {
      const draftStep = findStep(draft, step.id)!;
      draftStep.sections = draftStep.sections.filter((item) => item.id !== id);
    });
    select({ stepId: step.id });
    closeSettings();
    notify(
      `Deleted “${title}”${fields.length ? ` and its ${countOf(fields.length, "field")}` : ""}.`,
      true,
    );
  };
}

export default function SectionCard({
  step,
  section,
  index,
  sectionDrop,
}: {
  step: JourneyStep;
  section: JourneySection;
  index: number;
  sectionDrop: DropList;
}) {
  const { journey, selection, edit, select, openSettings, addField, notify } =
    useJourney();
  const deleteSection = useDeleteSection(step, section);
  const { id, title, repeat, fields } = section;
  const sectionSelection = { stepId: step.id, sectionId: id };

  const drop = useDropList(["field", "new-field"], (drag, dropIndex) => {
    if (drag.kind === "new-field") {
      return addField(step.id, id, drag.type, dropIndex);
    }
    if (drag.kind !== "field") return;
    const moved = findField(journey, step.id, drag.id)?.field;
    if (moved?.source && repeat) {
      return notify(
        `${moved.label} is asked once, so it can't go in a section families repeat.`,
      );
    }
    edit((draft) => {
      const from = findField(draft, step.id, drag.id);
      const to = findSection(draft, step.id, id);
      if (from && to) {
        relocate(from.section.fields, to.fields, from.field, dropIndex);
      }
    });
  });

  return (
    <li {...sectionDrop.getItemProps(index)} className="relative">
      {sectionDrop.dropIndex === index && <DropLine className="-top-2.5" />}
      <section
        aria-label={title}
        className={cn(
          "rounded-xl border bg-card",
          selection.sectionId === id && "border-highlight",
        )}
      >
        <div className="flex items-center gap-1 border-b p-1.5">
          <span
            {...getDragProps({ kind: "section", id }, "li")}
            title="Drag to reorder sections"
            className="flex size-8 shrink-0 cursor-grab items-center justify-center rounded-full text-muted-foreground hover:bg-muted active:cursor-grabbing"
          >
            <GripVertical className="size-4" />
          </span>
          <InlineInput
            aria-label="Section title"
            value={title}
            onFocus={() => select(sectionSelection)}
            onChange={({ target }) =>
              edit((draft) => {
                findSection(draft, step.id, id)!.title = target.value;
              }, `section-${id}`)
            }
            className="text-sm font-semibold"
          />
          {repeat && (
            <Badge variant="outline" className="max-sm:hidden">
              <Repeat /> Repeats, at least {repeat.min}
            </Badge>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${title} settings`}
            title="Section settings"
            onClick={() => openSettings(sectionSelection)}
          >
            <Settings2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${title}`}
            title="Delete section"
            onClick={deleteSection}
          >
            <Trash2 />
          </Button>
        </div>
        <ul
          {...drop.getListProps(fields.length)}
          className="grid min-h-20 gap-2 p-3 sm:grid-cols-2"
        >
          {fields.map((field, fieldIndex) => (
            <FieldCard
              key={field.id}
              step={step}
              field={field}
              index={fieldIndex}
              drop={drop}
            />
          ))}
          {fields.length === 0 && (
            <li
              className={cn(
                "col-span-full flex min-h-14 items-center justify-center rounded-lg border border-dashed px-3 text-center text-sm text-muted-foreground",
                drop.dropIndex !== null && "border-highlight bg-highlight-soft",
              )}
            >
              Drag a field here, or click one in the list below
            </li>
          )}
          {fields.length > 0 && drop.dropIndex === fields.length && (
            <li className="relative col-span-full h-1">
              <DropLine />
            </li>
          )}
        </ul>
      </section>
    </li>
  );
}
