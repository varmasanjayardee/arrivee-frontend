import type {
  Answers,
  ApplicationDetailType,
  JourneyField,
  JourneySection,
  JourneyStep,
} from "@/lib/types";
import { formatDate, formatDateTime } from "../../../_components/format";
import { formatRupees } from "../../../setup/fees/_components/fees";

export type StepState = "done" | "skipped" | "submitted" | "now" | "todo";

const FORM_STEP = "form";
const VISIT_STEP = "visit";
const FEE_KINDS: Record<string, string> = {
  registration_fee: "registration",
  admission_fee: "admission",
};

const isEmpty = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (Array.isArray(value) && value.length === 0);

// A required switch counts only when it is on.
export const isMissing = (value: unknown) => isEmpty(value) || value === false;

export const isFormStep = ({ id }: JourneyStep) => id === FORM_STEP;

export const getSteps = ({ journey }: ApplicationDetailType) =>
  journey.stages.flatMap(({ id }) =>
    journey.steps.filter(
      ({ stage, enabled }) => stage === id && enabled !== false,
    ),
  );

export const getProgress = (
  application: ApplicationDetailType,
  stepId: string,
) => application.steps.find(({ step_id }) => step_id === stepId);

export function getStepState(
  application: ApplicationDetailType,
  step: JourneyStep,
): StepState {
  const status = getProgress(application, step.id)?.status;
  if (status && status !== "in_progress") return status;
  return step.id === application.current_step &&
    application.status === "in_progress"
    ? "now"
    : "todo";
}

// The same rules as shown() in keyed-backend's arrivee/serializers.py.
export function isShown({ when }: JourneyField, answers: Answers) {
  if (!when?.field) return true;
  const value = answers[when.field];
  switch (when.op) {
    case "on":
      return value === true;
    case "off":
      return !value || (Array.isArray(value) && value.length === 0);
    case "is":
      return value === when.value;
    case "not":
      return value !== when.value;
    case "has":
      return Array.isArray(value) && value.includes(when.value);
    default:
      return true;
  }
}

export const getQuestions = ({ fields }: JourneySection, answers: Answers) =>
  fields.filter((field) => field.type !== "note" && isShown(field, answers));

export const getSections = ({ sections }: JourneyStep) =>
  sections.filter(({ fields }) => fields.some(({ type }) => type !== "note"));

export function getRows({ id }: JourneySection, answers: Answers) {
  const rows = answers[id];
  return Array.isArray(rows) ? (rows as Answers[]) : [];
}

export function getAnswerText(
  application: ApplicationDetailType,
  field: JourneyField,
  value: unknown,
) {
  if (isEmpty(value)) return "";
  if (field.source === "campus") return application.campus_name;
  if (field.source === "academic_year") return application.academic_year_name;
  if (field.source === "grade") return application.grade_name;
  if (field.type === "slot") return "Booked, see Visit";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (field.type === "date") return formatDate(String(value));
  return String(value);
}

export function countMissing(section: JourneySection, answers: Answers) {
  const count = (values: Answers) =>
    getQuestions(section, values).filter(
      ({ key, required }) => required && isMissing(values[key]),
    ).length;
  if (!section.repeat) return count(answers);
  const rows = getRows(section, answers);
  return rows.reduce(
    (total, row) => total + count({ ...answers, ...row }),
    Math.max(0, section.repeat.min - rows.length),
  );
}

export function getFeeSource(step: JourneyStep) {
  return step.sections
    .flatMap(({ fields }) => fields)
    .find(({ source }) => source && FEE_KINDS[source])?.source;
}

export const isFeePaid = (application: ApplicationDetailType, source: string) =>
  application.payments.some(
    ({ kind, status }) => kind === FEE_KINDS[source] && status === "success",
  );

export const hasVisit = (step: JourneyStep) =>
  step.id === VISIT_STEP ||
  step.sections.some(({ fields }) =>
    fields.some(({ type }) => type === "slot"),
  );

export const isWaitingForReview = (
  { documents, payments }: ApplicationDetailType,
  step: JourneyStep,
) =>
  getFeeSource(step)
    ? payments.some(
        ({ step_id, status }) => step_id === step.id && status === "pending",
      )
    : documents.some(
        ({ step_id, status }) => step_id === step.id && status === "submitted",
      );

export function getStepSummary(
  application: ApplicationDetailType,
  step: JourneyStep,
) {
  const payment = application.payments.find(
    ({ step_id, status }) => step_id === step.id && status === "success",
  );
  if (payment) {
    const mode = payment.gateway_payment_mode || payment.gateway;
    return `${formatRupees(Number(payment.amount))} by ${mode}`;
  }
  const visit = application.visits[0];
  if (visit && hasVisit(step)) {
    return `${formatDateTime(visit.expected_at)}, pass ${visit.pass_code}`;
  }
  switch (getStepState(application, step)) {
    case "done": {
      const completedAt = getProgress(application, step.id)?.completed_at;
      return completedAt ? `Done ${formatDateTime(completedAt)}` : "Done";
    }
    case "skipped":
      return "Skipped";
    case "submitted":
      return "Sent by the family, waiting for the school";
    case "now":
      return step.owner === "family"
        ? "Waiting for the family"
        : "Waiting for your team";
    default:
      return "Not reached yet";
  }
}

const findAnswer = (row: Answers, pattern: RegExp) =>
  String(Object.entries(row).find(([key]) => pattern.test(key))?.[1] ?? "");

// Each school writes its own form, so parents and the address are found by the names of the questions.
export function getFormDetails(application?: ApplicationDetailType) {
  const step = application?.journey.steps.find(isFormStep);
  if (!application || !step) return { guardians: [], home: "" };

  const progress = getProgress(application, step.id);
  const answers = progress?.answers ?? {};
  const parents = step.sections.find(
    ({ repeat, fields }) =>
      repeat && fields.some(({ key }) => /relation/i.test(key)),
  );
  const address = step.sections.find(
    ({ repeat, title }) => !repeat && /address|home/i.test(title),
  );

  return {
    submittedAt: progress?.submitted_at,
    guardians: (parents ? getRows(parents, answers) : []).map((row) => ({
      relationship: findAnswer(row, /relation/i),
      name: findAnswer(row, /name/i),
      phone: findAnswer(row, /mobile|phone/i),
      email: findAnswer(row, /email/i),
    })),
    home: address
      ? getQuestions(address, answers)
          .filter(({ type }) => type !== "toggle")
          .map((field) => getAnswerText(application, field, answers[field.key]))
          .filter(Boolean)
          .join(", ")
      : "",
  };
}

export function getAnswerErrors(error: Error | null) {
  const body = error?.cause as { answers?: Answers } | undefined;
  return body?.answers ?? {};
}

export const hasAnswerErrors = (error: Error) =>
  Object.keys(getAnswerErrors(error)).length > 0;
