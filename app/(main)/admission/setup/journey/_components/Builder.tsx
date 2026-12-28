import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { JourneyType } from "@/lib/types";
import BuilderBar from "./BuilderBar";
import BuilderNotice from "./BuilderNotice";
import { useJourney, useJourneyStore } from "./journey-store";
import Preview from "./Preview";
import SettingsSheet from "./SettingsSheet";
import StepCanvas from "./StepCanvas";
import StepRail from "./StepRail";

function useShortcuts() {
  const store = useJourneyStore();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const { selection, mode, isSettingsOpen, ...state } = store.getState();
      const isTyping = !!(event.target as HTMLElement).closest(
        "input, textarea, select",
      );
      if (isTyping || isSettingsOpen) return;

      const { stepId, fieldId } = selection;
      const hasModifier = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      const run = (action: () => void) => {
        event.preventDefault();
        action();
      };

      if (hasModifier && key === "z") {
        run(event.shiftKey ? state.redo : state.undo);
      } else if (hasModifier && key === "y") {
        run(state.redo);
      } else if (mode === "build" && fieldId) {
        if (hasModifier && key === "d") {
          run(() => state.duplicateField(stepId, fieldId));
        } else if (key === "delete" || key === "backspace") {
          run(() => state.deleteField(stepId, fieldId));
        } else if (key === "escape") {
          state.select({ stepId });
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [store]);
}

export default function Builder({ saved }: { saved: JourneyType }) {
  const { mode } = useJourney();
  const [isRailOpen, setIsRailOpen] = useState(false);
  useShortcuts();

  return (
    <div className="flex flex-col gap-6">
      <BuilderBar saved={saved} onOpenRail={() => setIsRailOpen(true)} />
      {mode === "preview" ? (
        <Preview />
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="sticky top-22 hidden max-h-[calc(100svh-7rem)] overflow-y-auto rounded-xl border bg-card p-2 md:block">
            <StepRail />
          </div>
          <StepCanvas />
        </div>
      )}
      <Sheet open={isRailOpen} onOpenChange={setIsRailOpen}>
        <SheetContent side="left" className="overflow-y-auto p-2 pt-10">
          <SheetTitle className="sr-only">Journey steps</SheetTitle>
          <StepRail onPick={() => setIsRailOpen(false)} />
        </SheetContent>
      </Sheet>
      <SettingsSheet />
      <BuilderNotice />
    </div>
  );
}
