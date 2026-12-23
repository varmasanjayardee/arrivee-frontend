import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { deleteNoteMutationFn } from "@/lib/api";
import type { FamilyType } from "@/lib/types";
import Section from "../../../_components/Section";
import { formatDateTime, joinText } from "../../../_components/format";
import NoteButton from "./NoteButton";

export default function Notes({
  file,
  childId,
}: {
  file: FamilyType;
  childId: number;
}) {
  const queryClient = useQueryClient();
  const notes = file.notes.filter(
    ({ application }) => !application || application === childId,
  );

  return (
    <Section
      title="Notes"
      description={
        notes.length
          ? undefined
          : "No notes yet. Notes stay with the team. Families never see them."
      }
      action={<NoteButton file={file} childId={childId} />}
    >
      <ul className="flex flex-col divide-y empty:hidden">
        {notes.map((note) => (
          <li
            key={note.id}
            className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="break-words whitespace-pre-wrap">{note.body}</p>
              <p className="text-xs text-muted-foreground">
                {joinText(
                  note.author,
                  formatDateTime(note.created_at),
                  note.application ? "" : "Whole family",
                )}
              </p>
            </div>
            <DeleteButton
              name="this note"
              description="It leaves the family file for the whole team."
              mutationFn={() => deleteNoteMutationFn(file.family.id, note.id)}
              onDeleted={() =>
                queryClient.invalidateQueries({ queryKey: ["admissions"] })
              }
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
