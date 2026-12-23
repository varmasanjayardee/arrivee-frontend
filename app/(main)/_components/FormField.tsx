import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

export default function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      <p id={`${id}-error`} className="text-sm text-destructive">
        {error}
      </p>
    </div>
  );
}
