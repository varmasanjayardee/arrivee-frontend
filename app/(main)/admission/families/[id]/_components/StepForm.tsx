import { useState, type FormEvent } from "react";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { saveStepMutationFn } from "@/lib/api";
import type {
  Answers,
  ApplicationDetailType,
  JourneyField,
  JourneySection,
  JourneyStep,
} from "@/lib/types";
import AnswerInput from "./AnswerInput";
import SectionAnswers from "./SectionAnswers";
import {
  getAnswerErrors,
  getAnswerText,
  getProgress,
  getQuestions,
  getSections,
  getStepState,
} from "./steps";

const FAMILY_TYPES = ["file", "slot", "payment"];

const isEditable = ({ type, source }: JourneyField) =>
  !source && !FAMILY_TYPES.includes(type);

export default function StepForm({
  application,
  step,
  section: onlySection,
  onSaved,
}: {
  application: ApplicationDetailType;
  step: JourneyStep;
  section?: JourneySection;
  onSaved: () => void;
}) {
  const [answers, setAnswers] = useState<Answers>(
    getProgress(application, step.id)?.answers ?? {},
  );
  const { mutate, isPending, error } = useAdmissionMutation(
    (submit: boolean) =>
      saveStepMutationFn(application.id, step.id, { answers, submit }),
    onSaved,
  );
  const errors = getAnswerErrors(error);
  const isFinished = ["done", "skipped"].includes(
    getStepState(application, step),
  );
  const sections = onlySection ? [onlySection] : getSections(step);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutate(false);
  }

  return (
    <>
      <form
        id="step-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col gap-4">
            {!onlySection && (
              <h3 className="text-[0.9375rem] font-bold">{section.title}</h3>
            )}
            {section.repeat ? (
              <>
                <p className="text-muted-foreground">
                  Rows the family added are kept as they are.
                </p>
                <SectionAnswers
                  application={application}
                  section={section}
                  answers={answers}
                />
              </>
            ) : (
              getQuestions(section, answers).map((field) => {
                const message = errors[field.key];
                return (
                  <FormField
                    key={field.id}
                    id={field.key}
                    label={`${field.label}${field.required ? " *" : ""}`}
                    error={message ? String(message) : undefined}
                  >
                    {isEditable(field) ? (
                      <AnswerInput
                        field={field}
                        defaultValue={answers[field.key]}
                        isInvalid={!!message}
                        onChange={(value) =>
                          setAnswers((current) => ({
                            ...current,
                            [field.key]: value,
                          }))
                        }
                      />
                    ) : (
                      <p id={field.key} className="text-muted-foreground">
                        {(field.type !== "file" &&
                          getAnswerText(
                            application,
                            field,
                            answers[field.key],
                          )) ||
                          (answers[field.key] ? "Uploaded" : "Not answered")}
                        ,{" "}
                        {field.source
                          ? "set on the application"
                          : "changed by the family"}
                      </p>
                    )}
                  </FormField>
                );
              })
            )}
          </div>
        ))}
      </form>
      <FormFooter formId="step-form" error={error} isPending={isPending}>
        {!isFinished && !onlySection && (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => mutate(true)}
          >
            Save and complete the step
          </Button>
        )}
      </FormFooter>
    </>
  );
}
