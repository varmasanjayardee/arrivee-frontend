import FormField from "@/app/(main)/_components/FormField";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Input } from "@/components/ui/input";
import type { MessageTiming, MessageTrigger, MessageUnit } from "@/lib/types";
import SettingsGroup from "../journey/_components/SettingsGroup";
import { getTriggers, getWhenText, UNITS } from "./message";

const WHEN_HINTS: Record<MessageTrigger, string> = {
  start: "0 sends it straight away.",
  done: "0 sends it straight away.",
  reminder:
    "Sent once, only if the family is still on this step then. Reminders stop when admission closes for their year.",
  staff:
    "A counsellor sends it from the family's page, for example after scheduling a test.",
};

export default function WhenFields({
  noun,
  timing,
  error,
  onChange,
}: {
  noun: string;
  timing: MessageTiming;
  error?: string;
  onChange: (changes: Partial<MessageTiming>) => void;
}) {
  return (
    <SettingsGroup title="When it's sent">
      <SwitchField
        name="message-on"
        label={`Send this ${noun}`}
        description="Off keeps it here without sending it."
        checked={timing.on}
        onCheckedChange={(on) => onChange({ on })}
      />
      <FormField id="message-trigger" label="Send">
        <OptionSelect
          id="message-trigger"
          defaultValue={timing.trigger}
          options={getTriggers(timing.step_id)}
          onChange={(value) =>
            onChange({
              trigger: value as MessageTrigger,
              // A reminder can't go out straight away.
              ...(value === "reminder" && { after: timing.after || 24 }),
            })
          }
        />
      </FormField>
      {timing.trigger !== "staff" && (
        <FormField
          id="message-after"
          label={
            timing.trigger === "reminder"
              ? "Remind after"
              : "Wait before sending"
          }
          error={error}
        >
          <div className="flex gap-2">
            <Input
              id="message-after"
              inputMode="numeric"
              autoComplete="off"
              className="w-24"
              value={timing.after}
              aria-invalid={!!error}
              aria-describedby="message-after-error"
              onChange={(event) =>
                onChange({
                  after: Number(event.target.value.replace(/\D/g, "")),
                })
              }
            />
            <OptionSelect
              id="message-unit"
              ariaLabel="Unit"
              defaultValue={timing.unit}
              options={UNITS}
              onChange={(value) => onChange({ unit: value as MessageUnit })}
            />
          </div>
        </FormField>
      )}
      <p className="text-muted-foreground">
        {timing.after > 0 && timing.trigger !== "staff" && (
          <>{getWhenText(timing)}. </>
        )}
        {WHEN_HINTS[timing.trigger]}
      </p>
    </SettingsGroup>
  );
}
