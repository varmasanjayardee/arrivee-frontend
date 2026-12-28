import type { Answers, JourneySection } from "@/lib/types";
import {
  getQuestions,
  getRows,
  isMissing,
} from "../../../families/[id]/_components/steps";

export type StepAnswers = {
  values: Answers;
  sectionId?: string;
  isOpen: boolean;
  showErrors: boolean;
  isDone: boolean;
};

export const NEW_ANSWERS: StepAnswers = {
  values: {},
  isOpen: false,
  showErrors: false,
  isDone: false,
};

export function getFilledRows(section: JourneySection, values: Answers) {
  const rows = getRows(section, values);
  const blanks = Math.max(0, (section.repeat?.min ?? 0) - rows.length);
  return [...rows, ...Array.from({ length: blanks }, (): Answers => ({}))];
}

export function getStats(section: JourneySection, values: Answers) {
  const rows = section.repeat ? getFilledRows(section, values) : [values];
  const answers = rows.flatMap((row) =>
    getQuestions(section, { ...values, ...row })
      .filter(({ required }) => required)
      .map(({ key }) => row[key]),
  );
  return {
    required: answers.length,
    missing: answers.filter(isMissing).length,
  };
}
