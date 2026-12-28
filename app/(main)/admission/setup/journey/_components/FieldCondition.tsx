import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import type {
  JourneyCondition,
  JourneyField,
  JourneyFieldType,
  JourneyStep,
} from "@/lib/types";
import { getFields } from "./definition";
import SettingsGroup from "./SettingsGroup";

const MODES = [
  { value: "always", label: "Always" },
  { value: "when", label: "Only when" },
];

type Rule = { value: JourneyCondition["op"]; label: string };
const CHOICE_RULES: Rule[] = [
  { value: "is", label: "is" },
  { value: "not", label: "is not" },
];
const RULES: Partial<Record<JourneyFieldType, Rule[]>> = {
  toggle: [
    { value: "on", label: "is on" },
    { value: "off", label: "is off" },
  ],
  select: CHOICE_RULES,
  seg: CHOICE_RULES,
  chips: [{ value: "has", label: "includes" }],
};

export default function FieldCondition({
  step,
  field: { id, when },
  onChange,
}: {
  step: JourneyStep;
  field: JourneyField;
  onChange: (when: JourneyCondition | null) => void;
}) {
  // A linked field's answer is an id, not one of its choices.
  const controls = getFields(step).filter(
    (field) => field.id !== id && !field.source && RULES[field.type],
  );
  const control = controls.find(({ key }) => key === when?.field);
  const rules = (control && RULES[control.type]) ?? [];

  function changeControl(key: string) {
    const next = controls.find((field) => field.key === key);
    if (!next) return;
    onChange({ field: key, op: RULES[next.type]![0].value, value: "" });
  }

  return (
    <SettingsGroup title="Show this field">
      {controls.length > 0 || when ? (
        <SegmentedControl
          label="Show this field"
          options={MODES}
          value={when ? "when" : "always"}
          onChange={(mode) =>
            onChange(
              mode === "when" ? { field: "", op: "on", value: "" } : null,
            )
          }
        />
      ) : (
        <p className="text-muted-foreground">
          Always shown. To show it only sometimes, add a yes or no, dropdown or
          choice field to this step first.
        </p>
      )}
      {when && (
        <div className="flex flex-col gap-2 rounded-xl border bg-muted/40 p-3">
          <OptionSelect
            key={when.field}
            id="when-field"
            ariaLabel="Depends on"
            defaultValue={when.field}
            defaultLabel="Choose a field"
            options={controls.map(({ key, label }) => ({ value: key, label }))}
            onChange={changeControl}
          />
          {control ? (
            <div className="grid grid-cols-2 gap-2">
              <OptionSelect
                key={`${when.field}-rule`}
                id="when-rule"
                ariaLabel="Condition"
                defaultValue={when.op}
                options={rules}
                onChange={(op) =>
                  onChange({ ...when, op: op as JourneyCondition["op"] })
                }
              />
              {control.type !== "toggle" && (
                <OptionSelect
                  key={`${when.field}-value`}
                  id="when-value"
                  ariaLabel="Answer"
                  defaultValue={when.value}
                  defaultLabel="Choose an answer"
                  options={control.options.map((option) => ({
                    value: option,
                    label: option,
                  }))}
                  onChange={(value) => onChange({ ...when, value })}
                />
              )}
            </div>
          ) : (
            <p className="text-warning">Pick the field this one depends on.</p>
          )}
        </div>
      )}
    </SettingsGroup>
  );
}
