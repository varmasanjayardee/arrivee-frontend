import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { FileDown, Pencil, StickyNote } from "lucide-react";
import DownloadButton from "@/app/(main)/_components/DownloadButton";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { FileSkeleton } from "@/app/(main)/_components/Skeletons";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useApplicationDrawer } from "@/hooks/use-application-drawer";
import { useCampusHref } from "@/hooks/use-campus";
import { applicationPdfQueryFn, familyQueryFn } from "@/lib/api";
import type { ApplicationDetailType, FamilyType } from "@/lib/types";
import ApplicationStatus from "../../_components/ApplicationStatus";
import { formatShare, joinText } from "../../_components/format";
import ChildFile from "../../families/[id]/_components/ChildFile";
import FamilyDetails from "../../families/[id]/_components/FamilyDetails";
import NoteButton from "../../families/[id]/_components/NoteButton";
import SendEmailButton from "../../families/[id]/_components/SendEmailButton";
import { getSteps, getStepState } from "../../families/[id]/_components/steps";
import { getFamilyName } from "../../leads/_components/options";
import PendingWith from "./PendingWith";
import RemarkButton from "./RemarkButton";

function DrawerContent({
  file,
  child,
}: {
  file: FamilyType;
  child: ApplicationDetailType;
}) {
  const drawer = useApplicationDrawer();
  const getHref = useCampusHref();
  const { applications } = file;
  const family = { ...file.family, lead: file.lead, children: [] };
  const name = child.child_name || "Child not named yet";
  const steps = getSteps(child);
  const done = steps.filter((step) =>
    ["done", "skipped"].includes(getStepState(child, step)),
  );

  return (
    <div className="flex flex-col gap-4">
      <SheetHeader className="flex-row flex-wrap items-center gap-3 p-0 pr-8">
        <UserAvatar name={name} photoUrl={null} className="size-12 text-base" />
        <div className="min-w-0 flex-1">
          <SheetTitle className="text-2xl font-bold tracking-tight">
            {name}
          </SheetTitle>
          <SheetDescription>
            {joinText(
              getFamilyName(family),
              child.grade_name || "No grade",
              child.academic_year_name || "No year",
              child.campus_name || "No campus",
            )}
          </SheetDescription>
        </div>
      </SheetHeader>
      <div className="flex flex-wrap items-center gap-1.5">
        <ApplicationStatus application={child} />
        <Badge variant="outline">{child.reference}</Badge>
        <Badge variant="secondary">
          {formatShare(done.length, steps.length)} steps done
        </Badge>
        <PendingWith
          application={{
            ...child,
            receipt_pending: child.payments.some(
              ({ status }) => status === "pending",
            ),
          }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          nativeButton={false}
          render={
            <Link
              href={getHref(`/admission/families/${family.id}`, {
                child: String(child.id),
              })}
            />
          }
        >
          <Pencil />
          Edit the form
        </Button>
        <DownloadButton
          variant="outline"
          icon={<FileDown />}
          queryFn={() => applicationPdfQueryFn(child.id)}
        >
          Download PDF
        </DownloadButton>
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
        <NoteButton file={file} childId={child.id} />
        <SendEmailButton familyId={family.id} childId={child.id} />
      </div>
      {applications.length > 1 && (
        <SegmentedControl
          label="Child"
          value={String(child.id)}
          onChange={(id) => drawer.open(family.id, Number(id))}
          options={applications.map(({ id, child_name, reference }) => ({
            value: String(id),
            label: child_name || reference,
          }))}
        />
      )}
      <FamilyDetails file={file} family={family} child={child} />
      <ChildFile key={child.id} application={child} file={file} />
    </div>
  );
}

export default function ApplicationDrawer() {
  const { familyId, childId, close } = useApplicationDrawer();
  const isOpen = familyId > 0 && childId > 0;
  const query = useQuery({
    queryKey: ["admissions", "family", familyId],
    queryFn: () => familyQueryFn(familyId),
    enabled: isOpen,
  });

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && close()}>
      <SheetContent
        aria-label="Application"
        className="data-[side=right]:w-full data-[side=right]:sm:max-w-3xl"
      >
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <QueryContent query={query} skeleton={<FileSkeleton />}>
            {(file) => {
              const child = file.applications.find(({ id }) => id === childId);
              return child ? (
                <DrawerContent file={file} child={child} />
              ) : (
                <p className="py-12 text-center text-muted-foreground">
                  This application was removed.
                </p>
              );
            }}
          </QueryContent>
        </div>
      </SheetContent>
    </Sheet>
  );
}
