import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Printer, StickyNote } from "lucide-react";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import SheetButton from "@/app/(main)/_components/SheetButton";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Button } from "@/components/ui/button";
import { useCampusHref } from "@/hooks/use-campus";
import { deleteLeadMutationFn } from "@/lib/api";
import type {
  ApplicationDetailType,
  FamilyType,
  LeadFamilyType,
} from "@/lib/types";
import ApplicationStatus from "../../../_components/ApplicationStatus";
import { joinText } from "../../../_components/format";
import RemarkButton from "../../../applications/_components/RemarkButton";
import LeadForm from "../../../leads/_components/LeadForm";
import { getFamilyName } from "../../../leads/_components/options";
import FamilyDetails from "./FamilyDetails";
import NoteButton from "./NoteButton";

export default function FamilyHeader({
  file,
  family,
  child,
}: {
  file: FamilyType;
  family: LeadFamilyType;
  child?: ApplicationDetailType;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const getHref = useCampusHref();
  const name = getFamilyName(family);

  async function handleDeleted() {
    router.push(getHref("/admission/leads"));
    // Reloading the deleted family itself would only show an error.
    await queryClient.invalidateQueries({
      queryKey: ["admissions"],
      predicate: ({ queryKey }) => queryKey[1] !== "family",
    });
  }

  return (
    <section className="rounded-xl border bg-card p-6 text-sm">
      <div className="flex flex-wrap items-start gap-4">
        <UserAvatar name={name} photoUrl={null} className="size-12 text-base" />
        <div className="min-w-48 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
            {child && <ApplicationStatus application={child} />}
          </div>
          <p className="mt-1 text-muted-foreground">
            {child
              ? joinText(
                  child.child_name || "Child not named yet",
                  child.grade_name || "No grade",
                  child.academic_year_name || "No year",
                  child.campus_name || "No campus",
                  child.reference,
                )
              : "Lead, no child added yet"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <Link
                href={`/admission/families/${family.id}/print`}
                target="_blank"
              />
            }
          >
            <Printer />
            Download PDF
          </Button>
          <NoteButton file={file} childId={child?.id} />
          {child && (
            <RemarkButton
              variant="outline"
              application={child}
              label={
                <>
                  <StickyNote />
                  {child.remark ? "Edit the remark" : "Add a remark"}
                </>
              }
            />
          )}
          <SheetButton
            title="Edit the family"
            description={name}
            variant="outline"
            disabled={!family.lead.can_work}
            label={
              <>
                <Pencil />
                Edit details
              </>
            }
          >
            {(close) => <LeadForm families={[family]} onSaved={close} />}
          </SheetButton>
          {family.lead.can_work && (
            <DeleteButton
              name={name}
              description="The family and its applications leave every list."
              mutationFn={() => deleteLeadMutationFn(family.id)}
              onDeleted={handleDeleted}
            />
          )}
        </div>
      </div>
      <div className="mt-5">
        <FamilyDetails file={file} family={family} child={child} />
      </div>
    </section>
  );
}
