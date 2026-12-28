import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type Option = { value: string; label: string };

export default function OptionSelect({
  id,
  name,
  ariaLabel,
  defaultValue = "",
  defaultLabel,
  options,
  emptyMessage = "Loading...",
  isInvalid,
  className = "w-full",
  onChange,
  onOpenChange,
}: {
  id: string;
  name?: string;
  ariaLabel?: string;
  defaultValue?: string;
  defaultLabel?: string;
  options?: Option[];
  emptyMessage?: string;
  isInvalid?: boolean;
  className?: string;
  onChange?: (value: string) => void;
  onOpenChange?: (isOpen: boolean) => void;
}) {
  // A save refreshes the form's data while its drawer closes; the picked value stays as it is.
  const [initialValue] = useState(defaultValue);

  return (
    <Select
      name={name}
      defaultValue={initialValue}
      onOpenChange={onOpenChange}
      onValueChange={(value) => onChange?.(value ?? "")}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={isInvalid}
        aria-describedby={name && `${id}-error`}
        className={className}
      >
        <SelectValue>
          {(value: string) =>
            options?.find((option) => option.value === value)?.label ??
            defaultLabel
          }
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options?.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
        {!options?.length && (
          <p className="p-2 text-sm text-muted-foreground">{emptyMessage}</p>
        )}
      </SelectContent>
    </Select>
  );
}
