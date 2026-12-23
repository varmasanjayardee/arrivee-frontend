import type { ComponentProps } from "react";

export default function CheckboxField({
  label,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex w-fit cursor-pointer items-center gap-2 py-1 has-disabled:cursor-not-allowed has-disabled:opacity-60">
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-primary"
        {...props}
      />
      {label}
    </label>
  );
}
