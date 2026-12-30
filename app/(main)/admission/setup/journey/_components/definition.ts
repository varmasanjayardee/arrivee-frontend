import type {
  AcademicYearType,
  CampusType,
  FeePlanType,
  GradeType,
  JourneyDefinition,
  JourneyField,
  JourneyFieldType,
  JourneySection,
  JourneySource,
  JourneyStep,
  VisitSlotType,
} from "@/lib/types";
import { FIELD_TYPES, getDefaultOptions, isFullWidth } from "./field-types";

export const FIRST_STEP = "form";

// The step and answer key keyed-backend reads each linked field from.
export const LINKS: Record<
  JourneySource,
  {
    stepId: string;
    key: string;
    label: string;
    type: JourneyFieldType;
    from: string;
    url: string;
    help?: string;
  }
> = {
  campus: {
    stepId: "form",
    key: "campus",
    label: "Campus",
    type: "select",
    from: "Campuses and gates",
    url: "/admission/setup/campuses",
  },
  academic_year: {
    stepId: "form",
    key: "academic_year",
    label: "Academic year",
    type: "select",
    from: "Academic years",
    url: "/admission/setup/academic-years",
    help: "Choose the campus first",
  },
  grade: {
    stepId: "form",
    key: "grade",
    label: "Applying for",
    type: "select",
    from: "Grades",
    url: "/admission/setup/grades",
    help: "Choose the campus first",
  },
  visit_slot: {
    stepId: "slot",
    key: "visit_slot",
    label: "Pick a day and time",
    type: "slot",
    from: "Visit slots",
    url: "/admission/setup/visit-slots",
  },
  registration_fee: {
    stepId: "regfee",
    key: "fee",
    label: "Application fee",
    type: "payment",
    from: "Fees",
    url: "/admission/setup/fees",
  },
  admission_fee: {
    stepId: "admfee",
    key: "fee",
    label: "Admission fee",
    type: "payment",
    from: "Fees",
    url: "/admission/setup/fees",
  },
};

export const SOURCES = Object.keys(LINKS) as JourneySource[];
export const FEE_KINDS: Partial<Record<JourneySource, string>> = {
  registration_fee: "registration",
  admission_fee: "admission",
};

export const createId = () => crypto.randomUUID().slice(0, 8);

const toKey = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "field";

export const joinNames = (names: string[]) =>
  new Intl.ListFormat("en-IN", { type: "conjunction" }).format(names);

export const countOf = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

// ---------- Find ----------

export const getOrderedSteps = ({ stages, steps }: JourneyDefinition) =>
  stages.flatMap(({ id }) => steps.filter(({ stage }) => stage === id));

export const getFields = ({ sections }: JourneyStep) =>
  sections.flatMap(({ fields }) => fields);

export const findStep = (
  { steps }: Pick<JourneyDefinition, "steps">,
  id: string,
) => steps.find((step) => step.id === id);

export const findSection = (
  journey: Pick<JourneyDefinition, "steps">,
  stepId: string,
  id: string,
) => findStep(journey, stepId)?.sections.find((section) => section.id === id);

export function findField(
  journey: Pick<JourneyDefinition, "steps">,
  stepId: string,
  id: string,
) {
  const step = findStep(journey, stepId);
  for (const section of step?.sections ?? []) {
    const field = section.fields.find((item) => item.id === id);
    if (step && field) return { step, section, field };
  }
}

export const getLinkedField = ({ fields }: JourneySection) =>
  fields.find(({ source }) => source);

// ---------- Create ----------

export function createField(
  key: string,
  label: string,
  type: JourneyFieldType,
  options: Partial<JourneyField> = {},
): JourneyField {
  return {
    id: createId(),
    key: key || toKey(label),
    keyLocked: !!key,
    label,
    type,
    required: false,
    help: "",
    placeholder: "",
    options: [],
    width: isFullWidth(type) ? "full" : "half",
    when: null,
    accept: "PDF, JPG or PNG",
    maxMb: 10,
    min: "",
    max: "",
    ...options,
  };
}

export const createSection = (
  title: string,
  fields: JourneyField[] = [],
  repeat: JourneySection["repeat"] = null,
): JourneySection => ({ id: createId(), title, repeat, fields });

export const createStep = (
  step: Partial<JourneyStep> & Pick<JourneyStep, "stage">,
): JourneyStep => ({
  id: createId(),
  title: "New step",
  desc: "Describe what happens here",
  action: "New step",
  cta: "Continue",
  owner: "family",
  details: [],
  ready: [],
  sections: [createSection("Details")],
  enabled: true,
  skippable: false,
  requires: [],
  handledBy: [],
  ...step,
});

export function getUniqueKey(step: JourneyStep, text: string, skipId?: string) {
  const keys = new Set(
    getFields(step)
      .filter(({ id }) => id !== skipId)
      .map(({ key }) => key),
  );
  const base = toKey(text);
  let key = base;
  for (let count = 2; keys.has(key); count++) key = `${base}_${count}`;
  return key;
}

export function createFieldOfType(type: JourneyFieldType, step: JourneyStep) {
  const { name } = FIELD_TYPES[type];
  return createField("", type === "note" ? "A note for families" : name, type, {
    key: getUniqueKey(step, name),
    options: getDefaultOptions(type),
    help:
      type === "note" ? "Write what the family should know at this point." : "",
  });
}

export function createLinkedField(source: JourneySource) {
  const { key, label, type, help = "" } = LINKS[source];
  return createField(key, label, type, { source, help, required: true });
}

// Each linked field is in the journey once, so a copy leaves them out.
export const cloneSection = (section: JourneySection): JourneySection => ({
  ...structuredClone(section),
  id: createId(),
  fields: section.fields
    .filter(({ source }) => !source)
    .map((field) => ({ ...structuredClone(field), id: createId() })),
});

// Journeys saved before fields could be linked are matched by answer key.
export function linkFields(definition: JourneyDefinition): JourneyDefinition {
  const linked = structuredClone(definition);
  for (const source of SOURCES) {
    const { stepId, key, type } = LINKS[source];
    const step = findStep(linked, stepId);
    const field =
      step &&
      getFields(step).find(
        (item) => item.source === source || (!item.source && item.key === key),
      );
    if (!field) continue;
    Object.assign(field, {
      source,
      type,
      key,
      required: true,
      keyLocked: true,
      when: null,
    });
  }
  return linked;
}

// ---------- Change a draft ----------

// The index is counted before the item is taken out.
export function relocate<T>(from: T[], to: T[], item: T, index: number) {
  const current = from.indexOf(item);
  if (current < 0) return;
  from.splice(current, 1);
  to.splice(from === to && current < index ? index - 1 : index, 0, item);
}

export function moveItem<T>(items: T[], item: T, direction: -1 | 1) {
  const from = items.indexOf(item);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= items.length) return;
  [items[from], items[to]] = [items[to], items[from]];
}

export function placeStep(
  draft: JourneyDefinition,
  stepId: string,
  stageId: string,
  index: number,
) {
  const step = findStep(draft, stepId);
  if (!step) return;
  const inStage = draft.steps.filter(({ stage }) => stage === stageId);
  relocate(step.stage === stageId ? inStage : [step], inStage, step, index);
  step.stage = stageId;
  draft.steps = [
    ...draft.steps.filter((item) => !inStage.includes(item)),
    ...inStage,
  ];
}

// Adds a ready-made step in its usual place in the stage. It waits for, and is
// waited for by, the usual steps, as long as they are on and in the right order.
export function insertReadyStep(
  draft: JourneyDefinition,
  ready: JourneyStep[],
  id: string,
  stageId: string,
) {
  const step = findStep({ steps: ready }, id);
  if (!step || findStep(draft, id)) return;
  const rankOf = (stepId: string) => ready.findIndex((s) => s.id === stepId);
  const inStage = draft.steps.filter(({ stage }) => stage === stageId);
  const next = inStage.findIndex((s) => rankOf(s.id) > rankOf(id));
  draft.steps.push({ ...structuredClone(step), stage: stageId });
  placeStep(draft, id, stageId, next < 0 ? inStage.length : next);

  const ordered = getOrderedSteps(draft);
  const position = ordered.findIndex((s) => s.id === id);
  const added = ordered[position];
  added.requires = added.requires.filter((need) =>
    ordered.slice(0, position).some((s) => s.id === need && s.enabled),
  );
  for (const later of ordered.slice(position + 1)) {
    if (findStep({ steps: ready }, later.id)?.requires.includes(id)) {
      later.requires = [...new Set([...later.requires, id])];
    }
  }
}

export function removeSteps(draft: JourneyDefinition, ids: string[]) {
  draft.steps = draft.steps.filter(({ id }) => !ids.includes(id));
  for (const step of draft.steps) {
    step.requires = step.requires.filter((id) => !ids.includes(id));
  }
}

// Turns a step on with the steps it needs, or off with the steps that need it.
export function setStepEnabled(
  draft: JourneyDefinition,
  id: string,
  enabled: boolean,
) {
  const changed: string[] = [];
  const visit = (step: JourneyStep) => {
    step.enabled = enabled;
    if (step.id !== id) changed.push(step.title);
    draft.steps
      .filter(
        (other) =>
          other.enabled !== enabled &&
          (enabled
            ? step.requires.includes(other.id)
            : other.requires.includes(step.id)),
      )
      .forEach((other) => {
        if (other.enabled !== enabled) visit(other);
      });
  };
  const step = findStep(draft, id);
  if (step) visit(step);
  return changed;
}

// ---------- Words ----------

export function getLinkedReason({ source, label }: JourneyField) {
  if (!source) return;
  return `${label || LINKS[source].label} is linked to ${LINKS[source].from}, so it stays in the journey once.`;
}

export function getConditionText({ when }: JourneyField, step: JourneyStep) {
  if (!when) return "";
  const control = getFields(step).find(({ key }) => key === when.field);
  if (!control) {
    return when.field
      ? "Depends on a removed field"
      : "Pick the field this depends on";
  }
  const label =
    control.label.length > 26
      ? `${control.label.slice(0, 25)}…`
      : control.label;
  const text = {
    on: "is on",
    off: "is off",
    is: `is ${when.value}`,
    not: `is not ${when.value}`,
    has: `includes ${when.value}`,
  }[when.op];
  return `Shows when “${label}” ${text}`;
}

// ---------- The school's set-up ----------

export type SchoolChoices = {
  campuses?: CampusType[];
  years?: AcademicYearType[];
  grades?: GradeType[];
  slots?: VisitSlotType[];
  plans?: FeePlanType[];
};

export const getOpenYears = (
  { years = [] }: SchoolChoices,
  campusId?: number,
) =>
  years.filter(
    (year) =>
      year.campus === campusId && year.is_active && !year.is_admission_closed,
  );

export const getOpenGrades = (
  { grades = [] }: SchoolChoices,
  campusId?: number,
) => grades.filter((grade) => grade.campus === campusId && grade.is_active);

export function getOpenSlots({ slots = [] }: SchoolChoices, campusId?: number) {
  const today = new Date().toLocaleDateString("en-CA");
  return slots.filter(
    (slot) =>
      slot.campus === campusId &&
      slot.date >= today &&
      slot.booked < slot.capacity,
  );
}

// A grade's own plan comes before the plan for every grade.
export function findFeePlan(
  { plans = [] }: SchoolChoices,
  kind: string | undefined,
  campusId?: number,
  yearId?: number,
  gradeId?: number,
) {
  const matches = plans.filter(
    (plan) =>
      plan.kind === kind &&
      plan.campus === campusId &&
      plan.academic_year === yearId,
  );
  return (
    matches.find(({ grades }) => !!gradeId && grades.includes(gradeId)) ??
    matches.find(({ grades }) => grades.length === 0)
  );
}

export type Gap = { text: string; url?: string; restore?: JourneySource };

// Why families would get stuck on a step. Choices still loading aren't checked.
export function getGaps(step: JourneyStep, choices: SchoolChoices): Gap[] {
  if (!step.enabled) return [];
  const { campuses, years, grades, slots, plans } = choices;
  const fields = getFields(step);
  const sources = SOURCES.filter((source) => LINKS[source].stepId === step.id);
  const indexOf = (source: JourneySource) =>
    fields.findIndex((field) => field.source === source);

  const gaps: Gap[] = sources
    .filter((source) => indexOf(source) < 0)
    .map((source) => ({
      text: `The ${LINKS[source].label} field is missing. Families can't finish this step without it.`,
      restore: source,
    }));

  const early = (["academic_year", "grade"] as const).filter(
    (source) =>
      sources.includes(source) &&
      indexOf(source) >= 0 &&
      indexOf(source) < indexOf("campus"),
  );
  if (early.length > 0) {
    gaps.push({
      text: `Move Campus above ${joinNames(early.map((source) => LINKS[source].label))}. Their choices depend on the campus the family picks.`,
    });
  }

  const feeKind = sources.map((source) => FEE_KINDS[source]).find(Boolean);
  for (const { id, name } of campuses ?? []) {
    const openYears = getOpenYears(choices, id);
    const openGrades = getOpenGrades(choices, id);
    if (sources.includes("academic_year") && years && !openYears.length) {
      gaps.push({
        text: `${name} has no academic year open for admission.`,
        url: LINKS.academic_year.url,
      });
    }
    if (sources.includes("grade") && grades && !openGrades.length) {
      gaps.push({ text: `${name} has no grades.`, url: LINKS.grade.url });
    }
    if (
      sources.includes("visit_slot") &&
      slots &&
      !getOpenSlots(choices, id).length
    ) {
      gaps.push({
        text: `${name} has no upcoming visit slots with places left.`,
        url: LINKS.visit_slot.url,
      });
    }
    if (!feeKind || !plans) continue;
    for (const year of openYears) {
      const unpaid = openGrades.filter(
        (grade) => !findFeePlan(choices, feeKind, id, year.id, grade.id),
      );
      if (unpaid.length === 0) continue;
      gaps.push({
        text: `${name}, ${year.name}: no ${feeKind} fee plan for ${joinNames(unpaid.map((grade) => grade.name))}.`,
        url: LINKS.registration_fee.url,
      });
    }
  }
  return gaps;
}
