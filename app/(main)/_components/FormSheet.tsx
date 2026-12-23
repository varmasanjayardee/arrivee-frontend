import type { ReactNode } from "react";
import { Pencil, Plus } from "lucide-react";
import SheetButton from "./SheetButton";

export default function FormSheet({
  label,
  editName,
  description,
  children,
}: {
  label: string;
  editName?: string;
  description: string;
  children: (close: () => void) => ReactNode;
}) {
  if (editName) {
    return (
      <SheetButton
        title={`Edit ${label}`}
        description={description}
        label={<Pencil />}
        aria-label={`Edit ${editName}`}
        variant="ghost"
        size="icon"
      >
        {children}
      </SheetButton>
    );
  }
  return (
    <SheetButton
      title={`Add ${label}`}
      description={description}
      label={
        <>
          <Plus />
          Add {label}
        </>
      }
    >
      {children}
    </SheetButton>
  );
}
