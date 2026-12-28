"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { FileSkeleton } from "@/app/(main)/_components/Skeletons";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { useCampusHref } from "@/hooks/use-campus";
import { familyQueryFn } from "@/lib/api";
import ChildForm from "../../../leads/_components/ChildForm";
import { getFamilyName } from "../../../leads/_components/options";
import ChildFile from "./ChildFile";
import FamilyHeader from "./FamilyHeader";
import LeadCard from "./LeadCard";

export default function FamilyFile() {
  const router = useRouter();
  const familyId = Number(useParams<{ id: string }>().id);
  const childId = Number(useSearchParams().get("child"));
  const getHref = useCampusHref();
  const query = useQuery({
    queryKey: ["admissions", "family", familyId],
    queryFn: () => familyQueryFn(familyId),
  });

  const showChild = (id: number) =>
    router.replace(
      getHref(`/admission/families/${familyId}`, { child: String(id) }),
      { scroll: false },
    );

  return (
    <QueryContent query={query} skeleton={<FileSkeleton />}>
      {(file) => {
        const { lead, applications } = file;
        const family = { ...file.family, lead, children: [] };
        const child =
          applications.find(({ id }) => id === childId) ?? applications[0];
        const name = getFamilyName(family);

        return (
          <div className="flex flex-col gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <Link
                href={getHref("/admission/families")}
                className="hover:text-foreground"
              >
                Families
              </Link>
              <span aria-hidden>/</span>
              <span className="font-semibold text-foreground">{name}</span>
            </nav>
            <FamilyHeader file={file} family={family} child={child} />
            <LeadCard family={family} lead={lead} />
            <div className="flex flex-wrap items-center gap-2">
              {applications.length > 0 && (
                <SegmentedControl
                  label="Child"
                  value={String(child.id)}
                  onChange={(id) => showChild(Number(id))}
                  options={applications.map((application) => ({
                    value: String(application.id),
                    label: `${application.child_name || "Child"} · ${application.status_label}`,
                  }))}
                />
              )}
              <SheetButton
                title="Add a child"
                description={name}
                variant="outline"
                disabled={!lead.can_work}
                label={
                  <>
                    <UserPlus />
                    Add child
                  </>
                }
              >
                {(close) => (
                  <ChildForm
                    families={[family]}
                    onSaved={(id) => {
                      close();
                      showChild(id);
                    }}
                  />
                )}
              </SheetButton>
            </div>
            {child ? (
              <ChildFile key={child.id} application={child} file={file} />
            ) : (
              <p className="rounded-xl border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
                No child yet. This is still a lead: add their child to open an
                application on your journey.
              </p>
            )}
          </div>
        );
      }}
    </QueryContent>
  );
}
