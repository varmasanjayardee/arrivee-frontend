import { useCallback, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { updateJourneyMutationFn } from "@/lib/api";
import type { JourneyInput, JourneyType } from "@/lib/types";
import { useJourney, useJourneyStore, type Journey } from "./journey-store";

const SAVE_DELAY_MS = 700;

// One scope, so saves and publishing reach the server in order.
export const SAVE_KEY = ["journey", "save"];
export const SAVE_SCOPE = { id: "journey" };

export const toInput = ({
  name,
  template,
  stages,
  steps,
}: Journey): JourneyInput => ({ name, template, draft: { stages, steps } });

export function useAutoSave(onSaved: (saved: JourneyType) => void) {
  const store = useJourneyStore();
  const { journey } = useJourney();
  const settledJourney = useDebounce(journey, SAVE_DELAY_MS);
  const lastSent = useRef(journey);
  const { mutate, isPending, error } = useMutation({
    mutationKey: SAVE_KEY,
    scope: SAVE_SCOPE,
    mutationFn: updateJourneyMutationFn,
    onSuccess: onSaved,
  });

  const save = useCallback(() => {
    const latest = store.getState().journey;
    if (latest === lastSent.current) return;
    lastSent.current = latest;
    mutate(toInput(latest));
  }, [store, mutate]);

  useEffect(save, [settledJourney, save]);
  // Leaving the page saves what is still waiting.
  useEffect(() => save, [save]);

  function retry() {
    mutate(toInput(store.getState().journey));
  }

  return { isSaving: isPending || settledJourney !== journey, error, retry };
}
