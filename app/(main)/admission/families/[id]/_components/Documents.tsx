import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { reviewDocumentMutationFn } from "@/lib/api";
import type { ApplicationDetailType } from "@/lib/types";
import ReviewActions from "./ReviewActions";

const STATUSES = {
  approved: { label: "Approved", variant: "success" },
  submitted: { label: "To check", variant: "warning" },
  reupload_requested: { label: "Asked again", variant: "destructive" },
} as const;

export default function Documents({
  application: { id: applicationId, documents },
  stepId,
  isFee = false,
}: {
  application: ApplicationDetailType;
  stepId: string;
  // Fee receipts are checked with the payment, so here they are only files.
  isFee?: boolean;
}) {
  return (
    <ul className="flex flex-col divide-y empty:hidden">
      {documents
        .filter(({ step_id }) => step_id === stepId)
        .map(({ id, url, original_name, field_key, status, reupload_note }) => (
          <li
            key={id}
            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="min-w-0">
              <a
                href={url}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2 font-semibold hover:underline"
              >
                <FileText className="size-4 shrink-0" />
                <span className="truncate">{original_name || field_key}</span>
              </a>
              {!isFee && (
                <p className="text-xs text-muted-foreground">{reupload_note}</p>
              )}
            </div>
            {!isFee && (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={STATUSES[status].variant}>
                  {STATUSES[status].label}
                </Badge>
                {status !== "approved" && (
                  <ReviewActions
                    rejectLabel="Ask again"
                    noteLabel="What's wrong, so they know what to upload"
                    canReject={status === "submitted"}
                    mutationFn={({ isApproved, note }) =>
                      reviewDocumentMutationFn(
                        applicationId,
                        id,
                        isApproved ? "approve" : "reupload",
                        note,
                      )
                    }
                  />
                )}
              </div>
            )}
          </li>
        ))}
    </ul>
  );
}
