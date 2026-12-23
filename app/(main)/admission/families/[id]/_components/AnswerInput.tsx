import CheckboxField from "@/app/(main)/_components/CheckboxField";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { JourneyField } from "@/lib/types";

const INPUT_TYPES: Partial<Record<JourneyField["type"], string>> = {
  tel: "tel",
  email: "email",
  number: "number",
  date: "date",
};

export default function AnswerInput({
  field: { key, type, options },
  defaultValue,
  isInvalid,
  onChange,
}: {
  field: JourneyField;
  defaultValue: unknown;
  isInvalid: boolean;
  onChange: (value: unknown) => void;
}) {
  const picked = Array.isArray(defaultValue) ? defaultValue.map(String) : [];

  switch (type) {
    case "toggle":
      return (
        <Switch
          id={key}
          defaultChecked={defaultValue === true}
          onCheckedChange={onChange}
        />
      );
    case "select":
    case "seg":
      return (
        <OptionSelect
          id={key}
          name={key}
          defaultValue={String(defaultValue ?? "")}
          isInvalid={isInvalid}
          options={[
            { value: "", label: "Not answered" },
            ...options.map((option) => ({ value: option, label: option })),
          ]}
          onChange={onChange}
        />
      );
    case "chips":
      return (
        <div id={key} role="group" className="grid sm:grid-cols-2">
          {options.map((option) => (
            <CheckboxField
              key={option}
              label={option}
              checked={picked.includes(option)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [...picked, option]
                    : picked.filter((value) => value !== option),
                )
              }
            />
          ))}
        </div>
      );
    case "tags":
      return (
        <Input
          id={key}
          defaultValue={picked.join(", ")}
          placeholder="Separate with commas"
          aria-invalid={isInvalid}
          aria-describedby={`${key}-error`}
          onChange={(event) =>
            onChange(
              event.target.value
                .split(",")
                .map((value) => value.trim())
                .filter(Boolean),
            )
          }
        />
      );
    case "textarea":
      return (
        <Textarea
          id={key}
          defaultValue={String(defaultValue ?? "")}
          aria-invalid={isInvalid}
          aria-describedby={`${key}-error`}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    default:
      return (
        <Input
          id={key}
          type={INPUT_TYPES[type] ?? "text"}
          defaultValue={String(defaultValue ?? "")}
          aria-invalid={isInvalid}
          aria-describedby={`${key}-error`}
          onChange={(event) => onChange(event.target.value)}
        />
      );
  }
}
