import FormField from "@/app/(main)/_components/FormField";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { JourneyOwner, JourneyStep } from "@/lib/types";
import CounsellorsField from "./CounsellorsField";
import { OWNERS } from "./field-types";
import {
  cloneSection,
  createId,
  findStep,
  joinNames,
  placeStep,
  removeSteps,
  setStepEnabled,
} from "./definition";
import { useJourney, useSelectedStep } from "./journey-store";
import SettingsGroup, { ItemActions } from "./SettingsGroup";

const OWNER_OPTIONS = Object.entries(OWNERS).map(([value, { label }]) => ({
  value,
  label,
}));

const toLines = (text: string) => text.split("\n");
const withoutBlanks = (lines: string[]) => lines.filter((line) => line.trim());

export default function StepSettings({ step }: { step: JourneyStep }) {
  const { journey, edit, select, closeSettings, notify } = useJourney();
  const { steps, index } = useSelectedStep();

  const change = (changes: Partial<JourneyStep>, key?: string) =>
    edit(
      (draft) => Object.assign(findStep(draft, step.id)!, changes),
      key && `${key}-${step.id}`,
    );

  function toggleEnabled(enabled: boolean) {
    let others: string[] = [];
    edit((draft) => {
      others = setStepEnabled(draft, step.id, enabled);
    });
    const alsoChanged = others.length
      ? `, and so ${others.length === 1 ? "is" : "are"} ${joinNames(others)}`
      : "";
    notify(`${step.title} is ${enabled ? "on" : "off"}${alsoChanged}.`, true);
  }

  function move(direction: -1 | 1) {
    const inStage = journey.steps.filter(({ stage }) => stage === step.stage);
    const target = inStage.indexOf(step) + direction;
    if (target < 0 || target >= inStage.length) return;
    edit((draft) =>
      placeStep(
        draft,
        step.id,
        step.stage,
        direction === 1 ? target + 1 : target,
      ),
    );
  }

  function duplicate() {
    const copy: JourneyStep = {
      ...structuredClone(step),
      id: createId(),
      title: `${step.title} (copy)`,
      lock: false,
      sections: step.sections.map(cloneSection),
    };
    edit((draft) => {
      const position = draft.steps.findIndex(({ id }) => id === step.id);
      draft.steps.splice(position + 1, 0, copy);
    });
    select({ stepId: copy.id });
    notify("Step duplicated.", true);
  }

  function remove() {
    const next = steps[index + 1] ?? steps[index - 1];
    edit((draft) => removeSteps(draft, [step.id]));
    select({ stepId: next.id });
    closeSettings();
    notify(`Deleted “${step.title}”.`, true);
  }

  const needed = step.requires
    .map((id) => findStep(journey, id)?.title)
    .filter((title) => title !== undefined);

  return (
    <>
      <SettingsGroup title="Details">
        <FormField id="step-title" label="Step name">
          <Input
            id="step-title"
            value={step.title}
            onChange={({ target }) => change({ title: target.value }, "title")}
          />
        </FormField>
        <FormField id="step-desc" label="Short description">
          <Textarea
            id="step-desc"
            value={step.desc}
            onChange={({ target }) => change({ desc: target.value }, "desc")}
          />
        </FormField>
        <FormField id="step-stage" label="Stage">
          <OptionSelect
            id="step-stage"
            defaultValue={step.stage}
            options={journey.stages.map(({ id, label }) => ({
              value: id,
              label: label || "Untitled stage",
            }))}
            onChange={(stage) => stage && change({ stage })}
          />
        </FormField>
      </SettingsGroup>

      <SettingsGroup title="Who completes it">
        <SegmentedControl
          label="Who completes it"
          options={OWNER_OPTIONS}
          value={step.owner}
          onChange={(owner) => change({ owner: owner as JourneyOwner })}
        />
        <p className="text-muted-foreground">{OWNERS[step.owner].hint}</p>
        {step.owner !== "auto" && (
          <CounsellorsField
            selected={step.handledBy}
            onChange={(handledBy) => change({ handledBy })}
          />
        )}
      </SettingsGroup>

      <SettingsGroup title="What families see">
        <FormField id="step-action" label="Headline on the journey page">
          <Input
            id="step-action"
            value={step.action}
            onChange={({ target }) =>
              change({ action: target.value }, "action")
            }
          />
        </FormField>
        <FormField id="step-cta" label="Main button">
          <Input
            id="step-cta"
            value={step.cta}
            onChange={({ target }) => change({ cta: target.value }, "cta")}
          />
        </FormField>
        <FormField id="step-details" label="How this step works, one per line">
          <Textarea
            id="step-details"
            value={step.details.join("\n")}
            onChange={({ target }) =>
              change({ details: toLines(target.value) }, "details")
            }
            onBlur={() =>
              change({ details: withoutBlanks(step.details) }, "details")
            }
          />
        </FormField>
        <FormField id="step-ready" label="What to have ready, one per line">
          <Textarea
            id="step-ready"
            value={step.ready.join("\n")}
            onChange={({ target }) =>
              change({ ready: toLines(target.value) }, "ready")
            }
            onBlur={() => change({ ready: withoutBlanks(step.ready) }, "ready")}
          />
        </FormField>
      </SettingsGroup>

      <SettingsGroup title="Rules">
        <SwitchField
          name="step-enabled"
          label="Show this step to families"
          description={
            step.lock
              ? "Every journey needs this step."
              : "Turn off to keep it as a draft."
          }
          checked={step.enabled}
          disabled={step.lock}
          onCheckedChange={toggleEnabled}
        />
        <SwitchField
          name="step-skippable"
          label="Counsellor can skip it"
          description="Like a test that isn't always needed."
          checked={step.skippable}
          onCheckedChange={(skippable) => change({ skippable })}
        />
        {needed.length > 0 && (
          <p className="text-muted-foreground">
            Needs {joinNames(needed)} to be on.
          </p>
        )}
      </SettingsGroup>

      <ItemActions
        name="step"
        lockedReason={
          step.lock
            ? "This step can't be deleted. Every journey needs it."
            : undefined
        }
        onMove={move}
        onDuplicate={duplicate}
        onDelete={remove}
      />
    </>
  );
}
