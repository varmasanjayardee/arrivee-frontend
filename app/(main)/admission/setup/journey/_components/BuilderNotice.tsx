import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useJourney } from "./journey-store";

const NOTICE_MS = 6000;

export default function BuilderNotice() {
  const { notice, undo, closeNotice } = useJourney();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(closeNotice, NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice, closeNotice]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 top-20 z-60 flex justify-center"
    >
      {notice && (
        <div
          key={notice.id}
          className="pointer-events-auto flex max-w-lg animate-in items-center gap-2 rounded-xl border bg-popover py-2 pr-2 pl-4 text-sm text-popover-foreground shadow-lg fade-in slide-in-from-top-2"
        >
          <p>{notice.message}</p>
          {notice.canUndo && (
            <Button variant="ghost" size="sm" onClick={undo}>
              Undo
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close message"
            onClick={closeNotice}
          >
            <X />
          </Button>
        </div>
      )}
    </div>
  );
}
