import type { ReactNode } from "react";
import Link from "next/link";
import { Eye, FileDown, Pencil, StickyNote } from "lucide-react";
import DownloadButton from "@/app/(main)/_components/DownloadButton";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useApplicationDrawer } from "@/hooks/use-application-drawer";
import { useCampusHref } from "@/hooks/use-campus";
import { applicationPdfQueryFn } from "@/lib/api";
import type { ApplicationType } from "@/lib/types";
import RemarkButton from "./RemarkButton";

function Action({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export default function ApplicationActions({
  application,
}: {
  application: ApplicationType;
}) {
  const { id, family, child_name, reference, remark } = application;
  const drawer = useApplicationDrawer();
  const getHref = useCampusHref();
  const name = child_name || reference;
  const remarkLabel = remark ? "Edit the remark" : "Add a remark";
  const button = { variant: "ghost", size: "icon-sm" } as const;

  return (
    <div className="flex justify-end gap-0.5">
      <Action label="View">
        <Button
          {...button}
          aria-label={`View ${name}`}
          onClick={() => drawer.open(family, id)}
        >
          <Eye />
        </Button>
      </Action>
      <Action label="Edit the form">
        <Button
          {...button}
          aria-label={`Edit the form of ${name}`}
          nativeButton={false}
          render={
            <Link
              href={getHref(`/admission/families/${family}`, {
                child: String(id),
              })}
            />
          }
        >
          <Pencil />
        </Button>
      </Action>
      <Action label="Download PDF">
        <DownloadButton
          {...button}
          aria-label={`Download the PDF of ${name}`}
          icon={<FileDown />}
          queryFn={() => applicationPdfQueryFn(id)}
        />
      </Action>
      <Action label={remarkLabel}>
        <RemarkButton
          {...button}
          application={application}
          aria-label={`${remarkLabel} for ${name}`}
          className={remark ? "text-highlight" : undefined}
          label={<StickyNote />}
        />
      </Action>
    </div>
  );
}
