import { CircleCheck, Pencil } from "lucide-react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { saveStepMutationFn } from "@/lib/api";
import type {
  ApplicationDetailType,
  JourneyStep,
  StepInput,
} from "@/lib/types";
import { formatCount } from "../../../_components/format";
import Documents from "./Documents";
import SectionAnswers from "./SectionAnswers";
import StepForm from "./StepForm";
import StepPayments from "./StepPayments";
import Visits from "./Visits";
import {
  getFeeSource,
  getProgress,
  getSections,
  getStepState,
  getStepSummary,
  hasAnswerErrors,
  hasVisit,
  isFormStep,
} from "./steps";

export default function StepPanel({
  application,
  step,
  number,
}: {
  application: ApplicationDetailType;
  step: JourneyStep;
  number: number;
}) {
  const progress = getProgress(application, step.id);
  const answers = progress?.answers ?? {};
  const { mutate, isPending, error } = useAdmissionMutation(
    (data: Omit<StepInput, "answers">) =>
      saveStepMutationFn(application.id, step.id, { answers, ...data }),
  );
  const isOpen = application.status === "in_progress";
  const isFinished = ["done", "skipped"].includes(
    getStepState(application, step),
  );
  const isForm = isFormStep(step);
  const feeSource = getFeeSource(step);
  const sections = getSections(step).filter(({ fields }) =>
    fields.some(({ type }) => !["note", "payment", "slot"].includes(type)),
  );

  return (
    <div className="flex flex-col gap-4 border-t px-6 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[0.9375rem] font-bold">
            Step {number} · {step.title}
          </h3>
          <p className="text-muted-foreground">
            {getStepSummary(application, step)}
          </p>
        </div>
        {isOpen && (
          <div className="flex flex-wrap gap-2">
            {sections.length > 0 && !isForm && (
              <SheetButton
                title={step.title}
                description="Answers the school can change"
                variant="outline"
                label={
                  <>
                    <Pencil />
                    Edit answers
                  </>
                }
              >
                {(close) => (
                  <StepForm
                    application={application}
                    step={step}
                    onSaved={close}
                  />
                )}
              </SheetButton>
            )}
            {!isFinished && step.skippable && (
              <Button
                variant="ghost"
                disabled={isPending}
                onClick={() => mutate({ skip: true })}
              >
                Skip
              </Button>
            )}
            {!isFinished && (
              <Button
                disabled={isPending}
                onClick={() => mutate({ submit: true })}
              >
                <CircleCheck />
                Mark complete
              </Button>
            )}
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {hasAnswerErrors(error)
            ? "Some answers are missing or wrong. Edit them, then complete the step."
            : error.message}
        </p>
      )}
      {progress?.note && progress.status !== "done" && (
        <p className="rounded-lg bg-warning/10 px-4 py-3 text-warning">
          {progress.note}
        </p>
      )}
      {isForm ? (
        <p className="rounded-lg bg-secondary px-4 py-3">
          {formatCount(application.documents.length, "document")} on file. The
          answers are under Overview below, where you can edit them.
        </p>
      ) : (
        sections.map((section) => (
          <div key={section.id} className="rounded-lg bg-secondary/60 p-4">
            <h4 className="mb-3 text-[0.9375rem] font-bold">{section.title}</h4>
            <SectionAnswers
              application={application}
              section={section}
              answers={answers}
            />
          </div>
        ))
      )}
      {!isForm && !feeSource && (
        <Documents application={application} stepId={step.id} />
      )}
      {feeSource && (
        <StepPayments
          application={application}
          step={step}
          source={feeSource}
          canTake={isOpen && !isFinished}
        />
      )}
      {hasVisit(step) && <Visits visits={application.visits} />}
    </div>
  );
}
