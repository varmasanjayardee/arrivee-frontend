import { TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function WatchFlag({
  reason,
  isFull = false,
}: {
  reason: string;
  isFull?: boolean;
}) {
  if (!reason) return null;
  if (isFull) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-destructive"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        <span>
          <strong className="font-semibold">On the watch list.</strong> {reason}
        </span>
      </p>
    );
  }
  return (
    <Badge variant="destructive" title={reason}>
      <TriangleAlert />
      Check first
    </Badge>
  );
}
