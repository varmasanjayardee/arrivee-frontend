import type { ComponentProps } from "react";
import FormField from "@/app/(main)/_components/FormField";
import { Input } from "@/components/ui/input";
import { isColor } from "../branding/_components/brand";

export default function ColorField({
  id,
  label,
  value,
  fallback = "",
  error,
  onChange,
  ...props
}: Omit<ComponentProps<typeof Input>, "onChange"> & {
  id: string;
  label: string;
  value: string;
  fallback?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <FormField id={id} label={label} error={error}>
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={`${label} picker`}
          className="h-9 w-12 shrink-0 cursor-pointer rounded-lg border bg-transparent p-1"
          value={[value, fallback].find(isColor) ?? "#808080"}
          onChange={(event) => onChange(event.target.value)}
        />
        <Input
          id={id}
          value={value}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={!!error}
          aria-describedby={`${id}-error`}
          onChange={(event) => onChange(event.target.value)}
          {...props}
        />
      </div>
    </FormField>
  );
}
