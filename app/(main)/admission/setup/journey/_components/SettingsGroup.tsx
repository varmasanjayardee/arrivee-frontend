import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SettingsGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h3 className="border-b pb-2 text-[0.9375rem] font-bold">{title}</h3>
      {children}
    </section>
  );
}

// Dragging needs a mouse, so every item can also be moved with buttons.
export function ItemActions({
  name,
  lockedReason,
  onMove,
  onDuplicate,
  onDelete,
  canDuplicate = true,
}: {
  name: string;
  lockedReason?: string;
  onMove: (direction: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  canDuplicate?: boolean;
}) {
  return (
    <SettingsGroup title={`This ${name}`}>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => onMove(-1)}>
          <ArrowUp /> Move up
        </Button>
        <Button variant="outline" onClick={() => onMove(1)}>
          <ArrowDown /> Move down
        </Button>
        <Button
          variant="outline"
          disabled={!canDuplicate}
          onClick={onDuplicate}
        >
          <Copy /> Duplicate
        </Button>
        <Button
          variant="destructive"
          disabled={!!lockedReason}
          onClick={onDelete}
        >
          <Trash2 /> Delete {name}
        </Button>
      </div>
      {lockedReason && <p className="text-muted-foreground">{lockedReason}</p>}
    </SettingsGroup>
  );
}
