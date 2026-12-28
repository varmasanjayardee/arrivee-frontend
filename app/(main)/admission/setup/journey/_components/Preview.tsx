import { useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-mobile";
import { brandingQueryFn } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  getTextColor,
  isColor,
  PORTAL,
} from "../../branding/_components/brand";
import { getOpenGrades, getOpenYears, LINKS } from "./definition";
import { useJourney, useSelectedStep } from "./journey-store";
import { NEW_ANSWERS, type StepAnswers } from "./preview-answers";
import PreviewStep from "./PreviewStep";
import { useSchoolChoices } from "./use-school-choices";
import { useTemplates } from "./use-templates";

const DEVICES = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
];

// The family portal is always light and wears the school's own colour.
const getPortalLook = (primary: string) =>
  ({
    "--background": "#ffffff",
    "--foreground": "#1f2937",
    "--card": "#ffffff",
    "--muted": "#f3f4f6",
    "--muted-foreground": "#5b6472",
    "--border": "#e2e5ea",
    "--input": "#cfd4dc",
    "--primary": primary,
    "--primary-foreground": getTextColor(primary),
    "--ring": primary,
    "--destructive": "#c22f1e",
    "--success": "#1d6a4f",
    "--warning": "#9d4307",
    colorScheme: "light",
  }) as CSSProperties;

export default function Preview() {
  const { journey, select } = useJourney();
  const { steps, index, step } = useSelectedStep();
  const { schoolName } = useTemplates();
  const isWide = useMediaQuery("(min-width: 1024px)");
  const [device, setDevice] = useState("desktop");
  const [answersByStep, setAnswersByStep] = useState<
    Record<string, StepAnswers>
  >({});
  const { data: branding } = useQuery({
    queryKey: ["branding"],
    queryFn: brandingQueryFn,
  });
  const choices = useSchoolChoices(step);

  const answers = answersByStep[step.id] ?? NEW_ANSWERS;
  const primary = branding?.school.primary ?? "";

  // Later steps use what was picked on the form, or the first of each.
  const isForm = step.id === LINKS.campus.stepId;
  const getPicked = (source: "campus" | "academic_year" | "grade") => {
    const { stepId, key } = LINKS[source];
    return Number(answersByStep[stepId]?.values[key]) || undefined;
  };
  const campusId =
    getPicked("campus") ?? (isForm ? undefined : choices.campuses?.[0]?.id);
  const school = {
    choices,
    campusId,
    yearId:
      getPicked("academic_year") ?? getOpenYears(choices, campusId)[0]?.id,
    gradeId: getPicked("grade") ?? getOpenGrades(choices, campusId)[0]?.id,
  };

  const changeAnswers = (changes: Partial<StepAnswers>) =>
    setAnswersByStep({
      ...answersByStep,
      [step.id]: { ...answers, ...changes },
    });

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          variant="outline"
          disabled={index === 0}
          onClick={() => select({ stepId: steps[index - 1].id })}
        >
          Previous step
        </Button>
        <SegmentedControl
          label="Preview size"
          options={DEVICES}
          value={device}
          onChange={setDevice}
        />
        <Button
          variant="outline"
          disabled={index === steps.length - 1}
          onClick={() => select({ stepId: steps[index + 1].id })}
        >
          Next step
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            setAnswersByStep({ ...answersByStep, [step.id]: NEW_ANSWERS })
          }
        >
          Clear answers
        </Button>
      </div>

      <div
        style={getPortalLook(isColor(primary) ? primary : PORTAL.primary)}
        className={cn(
          "w-full overflow-hidden rounded-xl border bg-muted text-foreground shadow-lg transition-[max-width] duration-300",
          device === "phone" ? "max-w-sm" : "max-w-6xl",
        )}
      >
        <header className="flex h-16 items-center justify-between gap-4 border-b bg-background px-6">
          <b className="truncate text-lg font-semibold text-primary">
            {schoolName}
          </b>
          <span className="text-sm text-muted-foreground">Admissions</span>
        </header>
        <div className="p-4 sm:p-6">
          <p className="flex items-center gap-1.5 text-sm font-medium text-primary">
            <ArrowLeft className="size-4" /> Back to your journey
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground tabular-nums">
                Step {index + 1} of {steps.length}
              </p>
              <h2 className="text-2xl font-semibold">{step.title}</h2>
              <p className="text-sm text-muted-foreground">{step.desc}</p>
            </div>
            <Badge
              variant={
                !step.enabled
                  ? "outline"
                  : answers.isDone
                    ? "success"
                    : "default"
              }
            >
              {!step.enabled ? "Off" : answers.isDone ? "Done" : "To do"}
            </Badge>
          </div>
          {!step.enabled && (
            <p className="mt-4 rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning">
              This step is off, so families skip it. This is how it would look.
            </p>
          )}
          {step.owner !== "family" && (
            <p className="mt-4 rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning">
              {step.owner === "admissions"
                ? "Families see this step as a status. The admissions team fills in the form below."
                : "Nothing is needed from anyone here. This step completes on its own."}
            </p>
          )}
          <div className="mt-6 overflow-hidden rounded-xl border bg-card">
            <PreviewStep
              key={step.id}
              step={step}
              nextStep={steps[index + 1]}
              answers={answers}
              school={school}
              isSplit={device === "desktop" && isWide}
              onChange={changeAnswers}
            />
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Answers typed here stay in this preview of {journey.name}. Nothing is
        sent to families.
      </p>
    </div>
  );
}
