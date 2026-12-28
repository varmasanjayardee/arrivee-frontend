import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import FormSheetContent from "@/app/(main)/_components/FormSheetContent";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import FieldSettings from "./FieldSettings";
import { FIELD_TYPES } from "./field-types";
import { findField, findSection } from "./definition";
import { useJourney, useSelectedStep, type Selection } from "./journey-store";
import SectionSettings from "./SectionSettings";
import StepSettings from "./StepSettings";

type Crumb = { label: string; selection: Selection };

export default function SettingsSheet() {
  const { journey, selection, isSettingsOpen, select, closeSettings } =
    useJourney();
  const { step } = useSelectedStep();
  const { sectionId, fieldId } = selection;
  const found = fieldId ? findField(journey, step.id, fieldId) : undefined;
  const section =
    found?.section ??
    (sectionId ? findSection(journey, step.id, sectionId) : undefined);

  let title = "Step settings";
  let description = step.title;
  let content: ReactNode = <StepSettings key={step.id} step={step} />;
  const crumbs: Crumb[] = [];
  if (section) {
    title = "Section settings";
    description = section.title;
    content = (
      <SectionSettings key={section.id} step={step} section={section} />
    );
    crumbs.push({ label: step.title, selection: { stepId: step.id } });
  }
  if (found) {
    title = FIELD_TYPES[found.field.type].name;
    description = found.field.label;
    content = <FieldSettings key={found.field.id} {...found} />;
    crumbs.push({
      label: found.section.title,
      selection: { stepId: step.id, sectionId: found.section.id },
    });
  }

  return (
    <Sheet
      open={isSettingsOpen}
      onOpenChange={(isOpen) => !isOpen && closeSettings()}
    >
      <FormSheetContent title={title} description={description}>
        <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-4 pt-1 pb-6">
          {crumbs.length > 0 && (
            <nav
              aria-label="Part of"
              className="-mb-4 -ml-1 flex flex-wrap items-center"
            >
              {crumbs.map(({ label, selection: target }) => (
                <Button
                  key={label}
                  variant="ghost"
                  size="sm"
                  className="max-w-48 text-muted-foreground"
                  onClick={() => select(target)}
                >
                  <span className="truncate">{label || "Untitled"}</span>
                  <ChevronRight />
                </Button>
              ))}
            </nav>
          )}
          {content}
        </div>
      </FormSheetContent>
    </Sheet>
  );
}
