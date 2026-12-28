import Link from "next/link";
import FormField from "@/app/(main)/_components/FormField";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  JourneyField,
  JourneyFieldType,
  JourneySection,
  JourneyStep,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import FieldCondition from "./FieldCondition";
import FieldOptions from "./FieldOptions";
import {
  FIELD_TYPES,
  getDefaultOptions,
  hasChoices,
  isFullWidth,
  PICKABLE_TYPES,
} from "./field-types";
import {
  findField,
  getFields,
  getLinkedReason,
  getUniqueKey,
  LINKS,
  moveItem,
} from "./definition";
import { useJourney } from "./journey-store";
import SettingsGroup, { ItemActions } from "./SettingsGroup";

const WIDTHS = [
  { value: "half", label: "Half" },
  { value: "full", label: "Full" },
];
const TYPES_WITH_PLACEHOLDER: JourneyFieldType[] = [
  "text",
  "textarea",
  "email",
  "tel",
  "number",
  "select",
];

export default function FieldSettings({
  step,
  section,
  field,
}: {
  step: JourneyStep;
  section: JourneySection;
  field: JourneyField;
}) {
  const { edit, duplicateField, deleteField } = useJourney();
  const { id, type } = field;
  const link = field.source && LINKS[field.source];
  const isNote = type === "note";

  const change = (changes: Partial<JourneyField>, key?: string) =>
    edit(
      (draft) => Object.assign(findField(draft, step.id, id)!.field, changes),
      key && `${key}-${id}`,
    );

  // Conditions point at the answer key, so they follow it.
  const changeKey = (
    newKey: string,
    changes: Partial<JourneyField>,
    editKey?: string,
  ) =>
    edit(
      (draft) => {
        const found = findField(draft, step.id, id)!;
        for (const { when } of getFields(found.step)) {
          if (when?.field === field.key) when.field = newKey;
        }
        Object.assign(found.field, changes, { key: newKey });
      },
      editKey && `${editKey}-${id}`,
    );

  function changeType(newType: JourneyFieldType) {
    change({
      type: newType,
      ...(isFullWidth(newType) && !isFullWidth(type) && { width: "full" }),
      ...(field.options.length === 0 && {
        options: getDefaultOptions(newType),
      }),
    });
  }

  return (
    <>
      <SettingsGroup title="Question">
        <FormField id="field-label" label={isNote ? "Title" : "Question"}>
          <Textarea
            id="field-label"
            value={field.label}
            onChange={({ target }) =>
              changeKey(
                field.keyLocked
                  ? field.key
                  : getUniqueKey(step, target.value, id),
                { label: target.value },
                "label",
              )
            }
          />
        </FormField>
        <FormField id="field-help" label={isNote ? "Message" : "Help text"}>
          <Textarea
            id="field-help"
            value={field.help}
            placeholder={isNote ? undefined : "Shown under the field"}
            onChange={({ target }) => change({ help: target.value }, "help")}
          />
        </FormField>
        {TYPES_WITH_PLACEHOLDER.includes(type) && (
          <FormField id="field-placeholder" label="Placeholder">
            <Input
              id="field-placeholder"
              value={field.placeholder}
              onChange={({ target }) =>
                change({ placeholder: target.value }, "placeholder")
              }
            />
          </FormField>
        )}
        {!isNote && (
          <FormField id="field-key" label="Answer key">
            <Input
              id="field-key"
              value={field.key}
              readOnly={!!link}
              spellCheck={false}
              className="font-mono read-only:text-muted-foreground"
              onChange={({ target }) =>
                changeKey(
                  target.value.replace(/\W/g, "_").toLowerCase(),
                  { keyLocked: true },
                  "key",
                )
              }
              onBlur={() => {
                if (field.key) return;
                changeKey(getUniqueKey(step, field.label, id), {
                  keyLocked: false,
                });
              }}
            />
            <p className="text-muted-foreground">
              {link
                ? "Admissions reads this answer by its key, so it can't change."
                : "Used in exports. Follows the question until you edit it."}
            </p>
          </FormField>
        )}
      </SettingsGroup>

      <SettingsGroup title="Rules">
        {!isNote && (
          <SwitchField
            name="field-required"
            label="Required"
            description={
              link
                ? "Always required: admissions needs this answer."
                : "Families can't submit without it."
            }
            checked={field.required}
            disabled={!!link}
            onCheckedChange={(required) => change({ required })}
          />
        )}
        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold">Width</span>
          <SegmentedControl
            label="Width"
            options={WIDTHS}
            value={field.width}
            onChange={(width) =>
              change({ width: width as JourneyField["width"] })
            }
          />
        </div>
        {type === "number" && (
          <div className="grid grid-cols-2 gap-3">
            <FormField id="field-min" label="Lowest">
              <Input
                id="field-min"
                type="number"
                value={field.min}
                onChange={({ target }) => change({ min: target.value }, "min")}
              />
            </FormField>
            <FormField id="field-max" label="Highest">
              <Input
                id="field-max"
                type="number"
                value={field.max}
                onChange={({ target }) => change({ max: target.value }, "max")}
              />
            </FormField>
          </div>
        )}
        {type === "file" && (
          <div className="grid grid-cols-2 gap-3">
            <FormField id="field-accept" label="Accepted files">
              <Input
                id="field-accept"
                value={field.accept}
                onChange={({ target }) =>
                  change({ accept: target.value }, "accept")
                }
              />
            </FormField>
            <FormField id="field-max-mb" label="Max size, MB">
              <Input
                id="field-max-mb"
                type="number"
                min={1}
                value={field.maxMb}
                onChange={({ target }) =>
                  change({ maxMb: Math.max(1, Number(target.value)) }, "max-mb")
                }
              />
            </FormField>
          </div>
        )}
      </SettingsGroup>

      {link ? (
        <SettingsGroup title="Choices">
          <p className="text-muted-foreground">
            These come from {link.from}, so families only see what you&apos;ve
            set up there.
          </p>
          <Button
            variant="outline"
            className="w-fit"
            nativeButton={false}
            render={<Link href={link.url} />}
          >
            Open {link.from}
          </Button>
        </SettingsGroup>
      ) : (
        <>
          {hasChoices(type) && (
            <FieldOptions
              options={field.options}
              onChange={(options, key) => change({ options }, key)}
            />
          )}
          <FieldCondition
            step={step}
            field={field}
            onChange={(when) => change({ when })}
          />
          <SettingsGroup title="Field type">
            <div
              role="group"
              aria-label="Field type"
              className="grid grid-cols-3 gap-1.5"
            >
              {PICKABLE_TYPES.map((option) => {
                const { name, icon: Icon } = FIELD_TYPES[option];
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={option === type}
                    onClick={() => changeType(option)}
                    className={cn(
                      "flex min-h-15 flex-col items-center justify-center gap-1 rounded-lg border px-1 text-center text-xs outline-none focus-visible:border-ring",
                      option === type
                        ? "border-highlight bg-highlight-soft"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {name}
                  </button>
                );
              })}
            </div>
          </SettingsGroup>
        </>
      )}

      <ItemActions
        name="field"
        lockedReason={getLinkedReason(field)}
        canDuplicate={!link}
        onMove={(direction) =>
          edit((draft) => {
            const found = findField(draft, step.id, id)!;
            moveItem(found.section.fields, found.field, direction);
          })
        }
        onDuplicate={() => duplicateField(step.id, id)}
        onDelete={() => deleteField(step.id, id)}
      />
      {section.repeat && (
        <p className="text-muted-foreground">
          Asked once for each {section.repeat.one.toLowerCase()}.
        </p>
      )}
    </>
  );
}
