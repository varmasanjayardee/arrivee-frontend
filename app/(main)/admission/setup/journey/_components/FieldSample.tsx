import type { ReactNode } from "react";
import type { JourneyField, JourneyStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FIELD_TYPES } from "./field-types";
import { countOf, FEE_KINDS, getOpenSlots, LINKS } from "./definition";
import { useSchoolChoices } from "./use-school-choices";

const MAX_CHIPS = 6;

function Box({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-8 w-full items-center justify-between gap-2 overflow-hidden rounded-md border bg-muted/60 px-2.5 text-xs whitespace-nowrap text-muted-foreground">
      {children}
    </span>
  );
}

function Chips({ options }: { options: string[] }) {
  const shown = options.slice(0, MAX_CHIPS);
  if (options.length > MAX_CHIPS) {
    shown.push(`+${options.length - MAX_CHIPS}`);
  }
  return (
    <span className="flex flex-wrap gap-1">
      {shown.map((option, index) => (
        <span
          key={index}
          className={cn(
            "rounded-full border px-2 py-0.5 text-xs",
            index === 0
              ? "border-foreground/70 bg-foreground/70 text-background"
              : "text-muted-foreground",
          )}
        >
          {option}
        </span>
      ))}
    </span>
  );
}

function LinkedSample({
  step,
  source,
}: {
  step: JourneyStep;
  source: NonNullable<JourneyField["source"]>;
}) {
  const choices = useSchoolChoices(step);
  const { campuses = [], plans = [] } = choices;
  const slotCount = campuses.reduce(
    (total, { id }) => total + getOpenSlots(choices, id).length,
    0,
  );
  const planCount = plans.filter(
    ({ kind }) => kind === FEE_KINDS[source],
  ).length;
  const text = {
    campus: countOf(campuses.length, "campus", "campuses"),
    academic_year: "Years of the chosen campus",
    grade: "Grades of the chosen campus",
    visit_slot: countOf(slotCount, "upcoming slot"),
    registration_fee: countOf(planCount, "fee plan"),
    admission_fee: countOf(planCount, "fee plan"),
  }[source];

  return (
    <Box>
      <span className="truncate">{text}</span>
      <span>From {LINKS[source].from}</span>
    </Box>
  );
}

// A quiet picture of what families will see.
export default function FieldSample({
  step,
  field,
}: {
  step: JourneyStep;
  field: JourneyField;
}) {
  const { type, source, options, placeholder, help, accept, maxMb } = field;
  const Icon = FIELD_TYPES[type].icon;
  if (source) return <LinkedSample step={step} source={source} />;

  switch (type) {
    case "select":
      return (
        <Box>
          <span className="truncate">{placeholder || "Choose"}</span>
          <Icon className="size-3.5" />
        </Box>
      );
    case "seg":
    case "chips":
      return <Chips options={options} />;
    case "tags":
      return <Chips options={["English", "Type and press Enter"]} />;
    case "toggle":
      return (
        <span className="flex max-w-full items-center gap-2 text-xs text-muted-foreground">
          <span className="flex h-4 w-7 shrink-0 items-center rounded-full bg-input px-0.5">
            <span className="size-3 rounded-full bg-background" />
          </span>
          <span className="truncate">{help || "Switch on or off"}</span>
        </span>
      );
    case "file":
      return (
        <Box>
          <span className="truncate">
            {accept}, up to {maxMb} MB
          </span>
          Upload
        </Box>
      );
    case "note":
      return (
        <span className="border-l-2 border-highlight pl-3 text-xs text-muted-foreground">
          {help}
        </span>
      );
    case "date":
      return (
        <Box>
          dd/mm/yyyy
          <Icon className="size-3.5" />
        </Box>
      );
    default:
      return (
        <Box>{placeholder || (type === "textarea" ? "Long answer" : "")}</Box>
      );
  }
}
