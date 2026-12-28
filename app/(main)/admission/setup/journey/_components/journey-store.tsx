import { createContext, useContext } from "react";
import { createStore, useStore } from "zustand";
import type { JourneyDefinition, JourneyFieldType } from "@/lib/types";
import {
  createFieldOfType,
  createId,
  createSection,
  findField,
  findStep,
  FIRST_STEP,
  getLinkedReason,
  getOrderedSteps,
  getUniqueKey,
} from "./definition";

export type Journey = JourneyDefinition & { name: string; template: string };
export type Selection = {
  stepId: string;
  sectionId?: string;
  fieldId?: string;
};
type Mode = "build" | "preview";

type JourneyState = {
  journey: Journey;
  past: Journey[];
  future: Journey[];
  lastEdit: { key?: string; at: number };
  selection: Selection;
  mode: Mode;
  isSettingsOpen: boolean;
  notice: { id: number; message: string; canUndo: boolean } | null;
  // Edits with the same key within a moment share one undo step.
  edit: (change: (draft: Journey) => void, key?: string) => void;
  undo: () => void;
  redo: () => void;
  select: (selection: Selection) => void;
  openSettings: (selection: Selection) => void;
  closeSettings: () => void;
  setMode: (mode: Mode) => void;
  notify: (message: string, canUndo?: boolean) => void;
  closeNotice: () => void;
  addField: (
    stepId: string,
    sectionId: string | undefined,
    type: JourneyFieldType,
    index?: number,
  ) => void;
  duplicateField: (stepId: string, id: string) => void;
  deleteField: (stepId: string, id: string) => void;
};

const MAX_UNDO_STEPS = 80;
const SAME_EDIT_MS = 1000;

export const createJourneyStore = (journey: Journey) =>
  createStore<JourneyState>((set, get) => ({
    journey,
    past: [],
    future: [],
    lastEdit: { at: 0 },
    selection: { stepId: FIRST_STEP },
    mode: "build",
    isSettingsOpen: false,
    notice: null,

    edit: (change, key) =>
      set(({ journey, past, lastEdit }) => {
        const draft = structuredClone(journey);
        change(draft);
        const at = Date.now();
        const isSameEdit =
          !!key && key === lastEdit.key && at - lastEdit.at < SAME_EDIT_MS;
        return {
          journey: draft,
          past: isSameEdit
            ? past
            : [...past.slice(1 - MAX_UNDO_STEPS), journey],
          future: [],
          lastEdit: { key, at },
          notice: null,
        };
      }),
    undo: () =>
      set(({ journey, past, future }) => {
        const previous = past.at(-1);
        if (!previous) return {};
        return {
          journey: previous,
          past: past.slice(0, -1),
          future: [journey, ...future],
          lastEdit: { at: 0 },
          notice: null,
        };
      }),
    redo: () =>
      set(({ journey, past, future }) => {
        const [next, ...rest] = future;
        if (!next) return {};
        return {
          journey: next,
          past: [...past, journey],
          future: rest,
          lastEdit: { at: 0 },
          notice: null,
        };
      }),
    select: (selection) => set({ selection }),
    openSettings: (selection) => set({ selection, isSettingsOpen: true }),
    closeSettings: () => set({ isSettingsOpen: false }),
    setMode: (mode) => set({ mode, isSettingsOpen: false }),
    notify: (message, canUndo = false) =>
      set({ notice: { id: Date.now(), message, canUndo } }),
    closeNotice: () => set({ notice: null }),

    addField: (stepId, sectionId, type, index) => {
      const { journey, edit, select } = get();
      const step = findStep(journey, stepId);
      if (!step) return;
      const field = createFieldOfType(type, step);
      edit((draft) => {
        const { sections } = findStep(draft, stepId)!;
        if (sections.length === 0) sections.push(createSection("New section"));
        const { fields } =
          sections.find(({ id }) => id === sectionId) ?? sections.at(-1)!;
        fields.splice(index ?? fields.length, 0, field);
      });
      select({ stepId, fieldId: field.id });
    },
    duplicateField: (stepId, id) => {
      const { journey, edit, select, notify } = get();
      const found = findField(journey, stepId, id);
      if (!found) return;
      const reason = getLinkedReason(found.field);
      if (reason) return notify(reason);
      const copyId = createId();
      edit((draft) => {
        const { step, section, field } = findField(draft, stepId, id)!;
        section.fields.splice(section.fields.indexOf(field) + 1, 0, {
          ...structuredClone(field),
          id: copyId,
          label: `${field.label} (copy)`,
          key: getUniqueKey(step, `${field.key}_copy`),
        });
      });
      select({ stepId, fieldId: copyId });
    },
    deleteField: (stepId, id) => {
      const { journey, edit, select, notify } = get();
      const found = findField(journey, stepId, id);
      if (!found) return;
      const reason = getLinkedReason(found.field);
      if (reason) return notify(reason);
      edit((draft) => {
        const { section, field } = findField(draft, stepId, id)!;
        section.fields.splice(section.fields.indexOf(field), 1);
      });
      select({ stepId, sectionId: found.section.id });
      set({ isSettingsOpen: false });
      notify(`Deleted “${found.field.label}”.`, true);
    },
  }));

export const JourneyContext = createContext<ReturnType<
  typeof createJourneyStore
> | null>(null);

export function useJourneyStore() {
  const store = useContext(JourneyContext);
  if (!store) {
    throw new Error("useJourneyStore must be used within a JourneyContext");
  }
  return store;
}

export const useJourney = () => useStore(useJourneyStore());

// A selected step can disappear with Undo, so the first step takes its place.
export function useSelectedStep() {
  const { journey, selection } = useJourney();
  const steps = getOrderedSteps(journey);
  const index = Math.max(
    0,
    steps.findIndex(({ id }) => id === selection.stepId),
  );
  return { steps, index, step: steps[index] };
}
