import type { ComponentProps, ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DownloadedFile } from "@/lib/types";

function saveFile({ blob, name }: DownloadedFile) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export default function DownloadButton({
  queryFn,
  icon,
  children,
  ...props
}: ComponentProps<typeof Button> & {
  queryFn: () => Promise<DownloadedFile>;
  icon: ReactNode;
}) {
  const { mutate, isPending, error } = useMutation({
    mutationFn: queryFn,
    onSuccess: saveFile,
  });

  return (
    <span className="relative inline-flex">
      <Button disabled={isPending} onClick={() => mutate()} {...props}>
        {isPending ? <LoaderCircle className="animate-spin" /> : icon}
        {children}
      </Button>
      {error && (
        <span
          role="alert"
          className="absolute right-0 bottom-full z-10 mb-1 w-max max-w-60 rounded-lg border bg-popover px-2 py-1 text-xs text-destructive shadow-md"
        >
          {error.message}
        </span>
      )}
    </span>
  );
}
