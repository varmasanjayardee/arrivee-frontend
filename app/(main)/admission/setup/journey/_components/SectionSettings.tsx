import FormField from "@/app/(main)/_components/FormField";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Input } from "@/components/ui/input";
import type { JourneySection, JourneyStep } from "@/lib/types";
import {
  cloneSection,
  countOf,
  findSection,
  findStep,
  getLinkedField,
  getUniqueKey,
  moveItem,
} from "./definition";
import { useJourney } from "./journey-store";
import { useDeleteSection } from "./SectionCard";
import SettingsGroup, { ItemActions } from "./SettingsGroup";

const NEW_REPEAT = { one: "Entry", add: "Add another", min: 1 };
const MAX_REPEATS = 10;

export default function SectionSettings({
  step,
  section,
}: {
  step: JourneyStep;
  section: JourneySection;
}) {
  const { edit, select, notify } = useJourney();
  const deleteSection = useDeleteSection(step, section);
  const { id, title, repeat, fields } = section;
  const linked = getLinkedField(section);
  const requiredCount = fields.filter(({ required }) => required).length;

  const change = (changes: Partial<JourneySection>, key?: string) =>
    edit(
      (draft) => Object.assign(findSection(draft, step.id, id)!, changes),
      key && `${key}-${id}`,
    );
  const changeRepeat = (changes: Partial<typeof NEW_REPEAT>) =>
    change({ repeat: { ...NEW_REPEAT, ...repeat, ...changes } }, "repeat");

  function duplicate() {
    const copy = { ...cloneSection(section), title: `${title} (copy)` };
    edit((draft) => {
      const draftStep = findStep(draft, step.id)!;
      const position = draftStep.sections.findIndex((item) => item.id === id);
      draftStep.sections.splice(position + 1, 0, copy);
      for (const field of copy.fields) {
        field.key = getUniqueKey(draftStep, field.key, field.id);
      }
    });
    select({ stepId: step.id, sectionId: copy.id });
    if (linked) {
      notify(
        "Copied without its linked fields. Each of those is in the journey once.",
        true,
      );
    }
  }

  return (
    <>
      <SettingsGroup title="Details">
        <FormField id="section-title" label="Section title">
          <Input
            id="section-title"
            value={title}
            onChange={({ target }) =>
              change({ title: target.value }, "section")
            }
          />
        </FormField>
        <p className="text-muted-foreground">
          {countOf(fields.length, "field")}, {requiredCount} required
        </p>
      </SettingsGroup>

      <SettingsGroup title="Repeating">
        <SwitchField
          name="section-repeat"
          label="Families can add more than one"
          description={
            linked && !repeat
              ? `${linked.label} is asked once, so this section can't repeat. Move it to another section first.`
              : "For parents, guardians or contacts."
          }
          checked={!!repeat}
          disabled={!!linked && !repeat}
          onCheckedChange={(isOn) =>
            change({ repeat: isOn ? NEW_REPEAT : null })
          }
        />
        {repeat && (
          <>
            <FormField id="repeat-one" label="Each one is called">
              <Input
                id="repeat-one"
                value={repeat.one}
                onChange={({ target }) => changeRepeat({ one: target.value })}
              />
            </FormField>
            <FormField id="repeat-add" label="Add button label">
              <Input
                id="repeat-add"
                value={repeat.add}
                onChange={({ target }) => changeRepeat({ add: target.value })}
              />
            </FormField>
            <FormField id="repeat-min" label="At least">
              <Input
                id="repeat-min"
                type="number"
                min={1}
                max={MAX_REPEATS}
                value={repeat.min}
                onChange={({ target }) =>
                  changeRepeat({
                    min: Math.min(
                      MAX_REPEATS,
                      Math.max(1, Math.round(Number(target.value))),
                    ),
                  })
                }
              />
            </FormField>
          </>
        )}
      </SettingsGroup>

      <ItemActions
        name="section"
        lockedReason={
          linked &&
          `It holds ${linked.label}, which every journey needs. Move that field to another section to delete this one.`
        }
        onMove={(direction) =>
          edit((draft) =>
            moveItem(
              findStep(draft, step.id)!.sections,
              findSection(draft, step.id, id)!,
              direction,
            ),
          )
        }
        onDuplicate={duplicate}
        onDelete={deleteSection}
      />
    </>
  );
}
