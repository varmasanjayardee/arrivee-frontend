import { GripVertical, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DropLine from "./DropLine";
import { relocate } from "./definition";
import SettingsGroup from "./SettingsGroup";
import { getDragProps, useDropList } from "./use-drop-list";

export default function FieldOptions({
  options,
  onChange,
}: {
  options: string[];
  onChange: (options: string[], key?: string) => void;
}) {
  const drop = useDropList(["option"], (drag, dropIndex) => {
    if (drag.kind !== "option") return;
    // Two choices can have the same text, so they are moved by position.
    const positions = options.map((_, index) => ({ index }));
    relocate(positions, positions, positions[drag.index], dropIndex);
    onChange(positions.map(({ index }) => options[index]));
  });

  return (
    <SettingsGroup title="Choices">
      <ul
        {...drop.getListProps(options.length)}
        className="flex flex-col gap-2"
      >
        {options.map((option, index) => (
          <li
            key={index}
            {...drop.getItemProps(index)}
            className="relative flex items-center gap-1"
          >
            {drop.dropIndex === index && <DropLine className="-top-1.5" />}
            <span
              {...getDragProps({ kind: "option", index }, "li")}
              title="Drag to reorder"
              className="flex h-9 w-6 shrink-0 cursor-grab items-center justify-center text-muted-foreground active:cursor-grabbing"
            >
              <GripVertical className="size-4" />
            </span>
            <Input
              aria-label={`Choice ${index + 1}`}
              value={option}
              onChange={({ target }) =>
                onChange(options.with(index, target.value), `option-${index}`)
              }
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${option || `choice ${index + 1}`}`}
              onClick={() => onChange(options.toSpliced(index, 1))}
            >
              <X />
            </Button>
          </li>
        ))}
        {drop.dropIndex === options.length && (
          <li className="relative h-1">
            <DropLine />
          </li>
        )}
      </ul>
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() => onChange([...options, `Option ${options.length + 1}`])}
      >
        <Plus /> Add a choice
      </Button>
    </SettingsGroup>
  );
}
