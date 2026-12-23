import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import FormField from "@/app/(main)/_components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function PickList({
  name,
  label,
  type,
  min,
  error,
  formatValue,
}: {
  name: string;
  label: string;
  type: "date" | "time";
  min?: string;
  error?: string;
  formatValue: (value: string) => string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<string[]>([]);

  function handleAdd() {
    const input = inputRef.current;
    if (!input?.value) return;
    setValues([...new Set([...values, input.value])].sort());
    input.value = "";
  }

  return (
    <FormField id={name} label={label} error={error}>
      <div className="flex gap-2">
        {/* Shares its name with the chosen values, so a value that was typed but not added still counts. */}
        <Input
          ref={inputRef}
          id={name}
          name={name}
          type={type}
          min={min}
          aria-invalid={!!error}
          aria-describedby={`${name}-error`}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            handleAdd();
          }}
        />
        <Button type="button" variant="outline" onClick={handleAdd}>
          <Plus />
          Add
        </Button>
      </div>
      {values.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {values.map((value) => (
            <li key={value}>
              <input type="hidden" name={name} value={value} />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                aria-label={`Remove ${formatValue(value)}`}
                onClick={() =>
                  setValues(values.filter((item) => item !== value))
                }
              >
                {formatValue(value)}
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </FormField>
  );
}
