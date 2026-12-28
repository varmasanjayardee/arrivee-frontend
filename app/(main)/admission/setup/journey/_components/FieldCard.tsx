import { Copy, GitBranch, Link2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { JourneyField, JourneyStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import DropLine from "./DropLine";
import FieldSample from "./FieldSample";
import { FIELD_TYPES } from "./field-types";
import { getConditionText } from "./definition";
import { useJourney } from "./journey-store";
import { getDragProps, type DropList } from "./use-drop-list";

export default function FieldCard({
  step,
  field,
  index,
  drop,
}: {
  step: JourneyStep;
  field: JourneyField;
  index: number;
  drop: DropList;
}) {
  const { selection, openSettings, duplicateField, deleteField } = useJourney();
  const { name, icon: Icon } = FIELD_TYPES[field.type];
  const isSelected = selection.fieldId === field.id;
  const isFull = field.width === "full";

  return (
    <li
      {...drop.getItemProps(index, isFull ? "y" : "x")}
      {...getDragProps({ kind: "field", id: field.id })}
      className={cn(
        "group/field relative min-w-0 cursor-grab active:cursor-grabbing",
        isFull && "sm:col-span-2",
      )}
    >
      {drop.dropIndex === index && (
        <DropLine
          className={
            isFull ? "" : "inset-x-auto inset-y-0 -left-1.5 h-auto w-0.5"
          }
        />
      )}
      <button
        type="button"
        aria-label={`${field.label}, ${name}${field.required ? ", required" : ""}`}
        onClick={() => openSettings({ stepId: step.id, fieldId: field.id })}
        className={cn(
          "flex size-full flex-col gap-2 rounded-lg border bg-background p-3 text-left transition-colors outline-none hover:border-muted-foreground focus-visible:border-ring",
          isSelected &&
            "border-highlight bg-highlight-soft hover:border-highlight",
        )}
      >
        <span
          className={cn(
            "flex max-w-full items-center gap-2",
            !field.source && "pr-14",
          )}
        >
          <Icon className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate text-sm font-semibold">
            {field.label || "Untitled field"}
          </span>
          {field.required && (
            <span aria-hidden className="text-destructive">
              *
            </span>
          )}
        </span>
        <span className="flex max-w-full flex-wrap items-center gap-2">
          <span className="truncate font-mono text-xs text-muted-foreground">
            {field.type === "note" ? name : field.key}
          </span>
          {field.when && (
            <Badge variant="highlight">
              <GitBranch />
              <span className="truncate">{getConditionText(field, step)}</span>
            </Badge>
          )}
          {field.source && (
            <Badge variant="outline">
              <Link2 /> Linked
            </Badge>
          )}
        </span>
        <FieldSample step={step} field={field} />
      </button>
      {!field.source && (
        <span
          className={cn(
            "absolute top-2 right-2 flex opacity-0 group-hover/field:opacity-100 focus-within:opacity-100",
            isSelected && "opacity-100",
          )}
        >
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Duplicate ${field.label}`}
            title="Duplicate (Ctrl+D)"
            onClick={() => duplicateField(step.id, field.id)}
          >
            <Copy />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${field.label}`}
            title="Delete (Delete key)"
            onClick={() => deleteField(step.id, field.id)}
          >
            <Trash2 />
          </Button>
        </span>
      )}
    </li>
  );
}
