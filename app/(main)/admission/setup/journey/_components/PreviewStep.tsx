import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  CircleHelp,
  FileText,
  HeartPulse,
  House,
  PenLine,
  Phone,
  Plus,
  Sparkles,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Answers, JourneyStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { isShown } from "../../../families/[id]/_components/steps";
import { useJourney } from "./journey-store";
import { getFilledRows, getStats, type StepAnswers } from "./preview-answers";
import PreviewField, { type PreviewSchool } from "./PreviewField";

const MAX_ROWS = 6;
const ICONS: [RegExp, LucideIcon][] = [
  [/question/i, CircleHelp],
  [/about/i, Sparkles],
  [/emergency|contact/i, Phone],
  [/parent|guardian|family|sibling/i, Users],
  [/child|student/i, User],
  [/address|home/i, House],
  [/school|education/i, BookOpen],
  [/health|medical|support/i, HeartPulse],
  [/declar|consent|sign/i, PenLine],
  [/pay|fee/i, Wallet],
  [/visit|slot|day|test/i, Calendar],
];

const getIcon = (title: string) =>
  ICONS.find(([pattern]) => pattern.test(title))?.[1] ?? FileText;

const bodyClassName = "flex flex-1 flex-col gap-6 p-6";
const footerClassName = "flex flex-col gap-2 border-t px-6 py-4";
const mainButtonClassName = "h-12 rounded-xl text-base";

export default function PreviewStep({
  step,
  nextStep,
  answers,
  school,
  isSplit,
  onChange,
}: {
  step: JourneyStep;
  nextStep?: JourneyStep;
  answers: StepAnswers;
  school: PreviewSchool;
  isSplit: boolean;
  onChange: (changes: Partial<StepAnswers>) => void;
}) {
  const { select, notify } = useJourney();
  const { sections } = step;
  const { values, isDone, showErrors } = answers;

  if (sections.length === 0) {
    return (
      <p className="p-6 text-muted-foreground">
        This step has no sections yet. Switch to Build to add some.
      </p>
    );
  }

  const stats = sections.map((section) => getStats(section, values));
  const required = stats.reduce((total, item) => total + item.required, 0);
  const missing = stats.reduce((total, item) => total + item.missing, 0);
  const percent = required
    ? Math.round(((required - missing) / required) * 100)
    : 100;
  const hasMany = sections.length > 1;
  const nextSection = sections.find((_, index) => stats[index].missing > 0);
  const isBeside = hasMany && isSplit;
  const section =
    sections.find(({ id }) => id === answers.sectionId) ??
    nextSection ??
    sections[0];
  const index = sections.indexOf(section);

  const nextButton = nextStep && (
    <Button
      className={mainButtonClassName}
      onClick={() => select({ stepId: nextStep.id })}
    >
      Next: {nextStep.title}
    </Button>
  );

  function finish() {
    onChange({ isDone: true, showErrors: false, isOpen: false });
    notify(`${step.title}: done in this preview.`);
  }

  function save() {
    const { missing: left } = stats[index];
    if (left > 0) {
      onChange({ showErrors: true });
      return notify(`${left} required still to answer in ${section.title}.`);
    }
    if (!hasMany) return finish();
    const following = sections[index + 1];
    onChange({
      sectionId: following?.id,
      isOpen: !!following,
      showErrors: false,
    });
  }

  if (isDone && !hasMany) {
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check />
        </span>
        <div>
          <p className="text-lg font-semibold">{step.title} is done</p>
          <p className="text-sm text-muted-foreground">
            Families move on to the next step from here.
          </p>
        </div>
        <Button variant="link" onClick={() => onChange({ isDone: false })}>
          Fill it in again
        </Button>
        {nextButton}
      </div>
    );
  }

  const overview = (
    <div className="flex flex-col">
      <div className={bodyClassName}>
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-semibold">
              {isDone ? `${step.title} is submitted` : "New application"}
            </p>
            <span className="text-sm font-semibold tabular-nums">
              {isDone ? 100 : percent}%
            </span>
          </div>
          <progress
            max={100}
            value={isDone ? 100 : percent}
            aria-label="Complete"
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
          />
          <p className="mt-2 text-sm text-muted-foreground">
            {isDone
              ? "You can still add or change answers any time."
              : nextSection
                ? `Next: ${nextSection.title}. Saved as you go.`
                : "Everything required is filled in. Submit when you're ready."}
          </p>
        </div>
        <ul className="divide-y overflow-hidden rounded-xl border">
          {sections.map(({ id, title }, position) => {
            const { required: total, missing: left } = stats[position];
            const isComplete = isDone || left === 0;
            const Icon = isComplete ? Check : getIcon(title);
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-current={
                    isBeside && id === section.id ? "step" : undefined
                  }
                  onClick={() =>
                    onChange({ sectionId: id, isOpen: true, showErrors: false })
                  }
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted aria-[current=step]:bg-primary/5"
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full",
                      isComplete
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {isDone
                        ? "Submitted"
                        : total === 0
                          ? "Optional"
                          : left > 0
                            ? `${left} required left`
                            : "Complete"}
                    </span>
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={footerClassName}>
        {isDone ? (
          (nextButton ?? (
            <Button
              className={mainButtonClassName}
              onClick={() => onChange({ isDone: false })}
            >
              Fill it in again
            </Button>
          ))
        ) : (
          <Button
            className={cn(
              mainButtonClassName,
              "h-auto min-h-12 whitespace-normal",
            )}
            disabled={missing > 0}
            onClick={finish}
          >
            {missing > 0
              ? "Complete the required fields to submit"
              : step.cta || "Submit"}
          </Button>
        )}
      </div>
    </div>
  );

  const renderFields = (
    row: Answers,
    rowKey: string,
    onRowChange: (row: Answers) => void,
  ) => {
    const fields = section.fields.filter((field) =>
      isShown(field, { ...values, ...row }),
    );
    if (fields.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">
          No fields in this section yet. Switch to Build to add some.
        </p>
      );
    }
    return fields.map((field) => (
      <PreviewField
        key={field.id}
        id={`preview-${rowKey}-${field.id}`}
        field={field}
        answers={row}
        showErrors={showErrors}
        school={school}
        onChange={(value) => onRowChange({ ...row, [field.key]: value })}
      />
    ));
  };

  const rows = getFilledRows(section, values);
  const changeRows = (newRows: Answers[]) =>
    onChange({ values: { ...values, [section.id]: newRows } });

  const form = (
    <div className="flex min-w-0 flex-col">
      <div className={bodyClassName}>
        <div>
          {hasMany && !isBeside && (
            <Button
              variant="link"
              className="-ml-4"
              onClick={() => onChange({ isOpen: false })}
            >
              <ArrowLeft /> All sections
            </Button>
          )}
          <h3 className="text-lg font-semibold">{section.title}</h3>
          {hasMany && (
            <p className="text-xs text-muted-foreground">
              Section {index + 1} of {sections.length}
            </p>
          )}
        </div>
        {section.repeat ? (
          <>
            {rows.map((row, rowIndex) => (
              <fieldset
                key={rowIndex}
                className="flex min-w-0 flex-col gap-5 rounded-xl border p-4"
              >
                <legend className="px-1 text-sm font-semibold">
                  {section.repeat?.one} {rowIndex + 1}
                </legend>
                {renderFields(row, String(rowIndex), (newRow) =>
                  changeRows(rows.with(rowIndex, newRow)),
                )}
                {rows.length > (section.repeat?.min ?? 0) && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-fit"
                    onClick={() => changeRows(rows.toSpliced(rowIndex, 1))}
                  >
                    Remove
                  </Button>
                )}
              </fieldset>
            ))}
            {rows.length < MAX_ROWS && (
              <Button
                variant="outline"
                className="h-11 rounded-xl border-dashed"
                onClick={() => changeRows([...rows, {}])}
              >
                <Plus /> {section.repeat.add}
              </Button>
            )}
          </>
        ) : (
          renderFields(values, section.id, (newValues) =>
            onChange({ values: newValues }),
          )
        )}
      </div>
      <div className={footerClassName}>
        <Button className={mainButtonClassName} onClick={save}>
          {!hasMany
            ? step.cta || "Continue"
            : index === sections.length - 1
              ? "Save and review"
              : "Save and continue"}
        </Button>
      </div>
    </div>
  );

  if (isBeside) {
    return (
      <div className="grid grid-cols-[19rem_minmax(0,1fr)] divide-x">
        {overview}
        {form}
      </div>
    );
  }
  return !hasMany || answers.isOpen ? form : overview;
}
