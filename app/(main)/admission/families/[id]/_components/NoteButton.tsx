import { NotebookPen } from "lucide-react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import type { FamilyType } from "@/lib/types";
import NoteForm from "./NoteForm";

export default function NoteButton({
  file,
  childId,
}: {
  file: FamilyType;
  childId?: number;
}) {
  return (
    <SheetButton
      title="Log a note"
      description="For the team only. Families never see notes."
      variant="outline"
      label={
        <>
          <NotebookPen />
          Log a note
        </>
      }
    >
      {(close) => <NoteForm file={file} childId={childId} onSaved={close} />}
    </SheetButton>
  );
}
