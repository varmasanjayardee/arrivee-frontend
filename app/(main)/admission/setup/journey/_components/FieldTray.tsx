import type { JourneySection, JourneyStep } from "@/lib/types";
import { FIELD_TYPES, PICKABLE_TYPES } from "./field-types";
import { useJourney } from "./journey-store";
import { getDragProps } from "./use-drop-list";

export default function FieldTray({
  step,
  section,
  index,
}: {
  step: JourneyStep;
  section?: JourneySection;
  index?: number;
}) {
  const { addField } = useJourney();

  return (
    <section
      aria-label="Fields"
      className="sticky bottom-4 z-10 rounded-xl border bg-card p-2 shadow-lg"
    >
      <p className="px-2 pb-1 text-xs text-muted-foreground">
        Drag a field into a section, or click to add it to{" "}
        <span className="font-semibold text-foreground">
          {section?.title || "a new section"}
        </span>
      </p>
      <ul className="flex gap-1 overflow-x-auto [scrollbar-width:thin]">
        {PICKABLE_TYPES.map((type) => {
          const { name, icon: Icon } = FIELD_TYPES[type];
          return (
            <li key={type} {...getDragProps({ kind: "new-field", type })}>
              <button
                type="button"
                aria-label={`Add ${name}`}
                onClick={() => addField(step.id, section?.id, type, index)}
                className="flex min-h-15 w-19 cursor-grab flex-col items-center justify-center gap-1 rounded-lg px-1 text-center text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted active:cursor-grabbing"
              >
                <Icon className="size-4.5" />
                {name}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
