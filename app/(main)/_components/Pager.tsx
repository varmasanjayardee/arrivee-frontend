import { Button } from "@/components/ui/button";

export default function Pager({
  pageIndex,
  pageCount,
  onChange,
}: {
  pageIndex: number;
  pageCount: number;
  onChange: (pageIndex: number) => void;
}) {
  if (pageCount < 2) return null;
  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-end gap-2 text-sm"
    >
      <span className="mr-2 text-muted-foreground">
        Page {pageIndex + 1} of {pageCount}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={pageIndex === 0}
        onClick={() => onChange(pageIndex - 1)}
      >
        Previous
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={pageIndex >= pageCount - 1}
        onClick={() => onChange(pageIndex + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
