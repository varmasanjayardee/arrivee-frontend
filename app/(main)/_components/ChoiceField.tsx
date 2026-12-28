import type { Choice } from "@/lib/types";

export default function ChoiceField({
  name,
  label,
  options,
  defaultValue,
  error,
  onChange,
}: {
  name: string;
  label: string;
  options: (Choice & { hint?: string })[];
  defaultValue?: string;
  error?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset aria-describedby={`${name}-error`}>
      <legend className="mb-2 text-[0.8125rem] font-semibold">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map(({ value, label, hint }) => (
          <label
            key={value}
            className="flex min-h-11 cursor-pointer flex-col justify-center rounded-lg border px-4 py-2 font-semibold transition-colors hover:bg-muted has-checked:border-highlight has-checked:bg-highlight-soft has-checked:text-highlight has-focus-visible:border-ring"
          >
            <input
              type="radio"
              name={name}
              value={value}
              defaultChecked={value === defaultValue}
              onChange={() => onChange?.(value)}
              className="sr-only"
            />
            {label}
            {hint && (
              <span className="text-xs font-normal text-muted-foreground">
                {hint}
              </span>
            )}
          </label>
        ))}
      </div>
      <p id={`${name}-error`} className="mt-2 text-destructive">
        {error}
      </p>
    </fieldset>
  );
}
