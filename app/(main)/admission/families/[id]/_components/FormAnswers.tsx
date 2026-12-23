import { Pencil } from "lucide-react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { Badge } from "@/components/ui/badge";
import type { ApplicationDetailType } from "@/lib/types";
import Section from "../../../_components/Section";
import SectionAnswers from "./SectionAnswers";
import StepForm from "./StepForm";
import {
  countMissing,
  getProgress,
  getSections,
  getSteps,
  isFormStep,
} from "./steps";

export default function FormAnswers({
  application,
}: {
  application: ApplicationDetailType;
}) {
  const step = getSteps(application).find(isFormStep);
  if (!step) {
    return (
      <Section
        title="Application form"
        description="This journey has no application form."
      >
        {null}
      </Section>
    );
  }
  const answers = getProgress(application, step.id)?.answers ?? {};

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      {getSections(step).map((section) => {
        const missing = countMissing(section, answers);
        return (
          <Section
            key={section.id}
            title={section.title}
            action={
              <div className="flex items-center gap-2">
                {missing > 0 && (
                  <Badge variant="warning">{missing} missing</Badge>
                )}
                {application.status === "in_progress" && !section.repeat && (
                  <SheetButton
                    title={section.title}
                    description="Answers the school can change. The family sees them."
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${section.title}`}
                    label={<Pencil />}
                  >
                    {(close) => (
                      <StepForm
                        application={application}
                        step={step}
                        section={section}
                        onSaved={close}
                      />
                    )}
                  </SheetButton>
                )}
              </div>
            }
          >
            <SectionAnswers
              application={application}
              section={section}
              answers={answers}
            />
          </Section>
        );
      })}
    </div>
  );
}
