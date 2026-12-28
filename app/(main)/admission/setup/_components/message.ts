import type {
  JourneyStep,
  MessageTiming,
  MessageTrigger,
  MessageUnit,
} from "@/lib/types";

export type MessageStep = Pick<JourneyStep, "id" | "title" | "cta">;

// The enquiry's messages go out before the family is on any step of the journey.
export const LEAD_STEP: MessageStep = {
  id: "lead",
  title: "Enquiry captured",
  cta: "",
};

const TRIGGERS: { value: MessageTrigger; label: string }[] = [
  { value: "start", label: "When the family reaches this step" },
  { value: "done", label: "When the family finishes this step" },
  {
    value: "reminder",
    label: "Reminder, if the family hasn't finished this step",
  },
  { value: "staff", label: "When admissions sends it" },
];

const LEAD_TRIGGERS: typeof TRIGGERS = [
  { value: "start", label: "When an enquiry comes in" },
  { value: "staff", label: "When admissions sends it" },
];

export const getTriggers = (stepId: string) =>
  stepId === LEAD_STEP.id ? LEAD_TRIGGERS : TRIGGERS;

export const UNITS: { value: MessageUnit; label: string }[] = [
  { value: "minutes", label: "minutes" },
  { value: "hours", label: "hours" },
  { value: "days", label: "days" },
];

// What the server fills in when it sends, with a sample for the preview.
export const PLACEHOLDERS: Record<string, string> = {
  "parent name": "Anita Mehra",
  "student first name": "Aarav",
  "student name": "Aarav Mehra",
  grade: "Year 3",
  "academic year": "2026-27",
  campus: "Main campus",
  school: "Your school",
  reference: "APP-2026-00012",
  counsellor: "Priya Sharma",
  "visit date": "Friday, 27 November 2026",
  "visit time": "10:30 AM",
  gate: "Gate 1",
  amount: "₹25,000",
  receipt: "TXN-48213",
};

// The standard emails use these, but the server has no value for them yet.
export const UNFILLED = [
  "test date",
  "test time",
  "test mode",
  "due date",
  "respond by",
];

const PLACEHOLDER = /\{([^{}]+)\}/g;

export const fillText = (value: string, values: Record<string, string>) =>
  value.replace(
    PLACEHOLDER,
    (_, name: string) => values[name.trim().toLowerCase()] ?? "",
  );

export const getPlaceholders = (value: string) =>
  [...value.matchAll(PLACEHOLDER)].map(([, name]) => name.trim().toLowerCase());

export function getWhenText({ step_id, trigger, after, unit }: MessageTiming) {
  if (trigger === "staff") return "When admissions sends it";
  const wait = after && `${after} ${after === 1 ? unit.slice(0, -1) : unit}`;
  if (trigger === "reminder") {
    return `Reminder after ${wait || "a wait"} if the step isn't done`;
  }
  const event =
    step_id === LEAD_STEP.id
      ? "an enquiry comes in"
      : `the family ${trigger === "start" ? "reaches" : "finishes"} this step`;
  return wait ? `${wait} after ${event}` : `Instantly when ${event}`;
}
