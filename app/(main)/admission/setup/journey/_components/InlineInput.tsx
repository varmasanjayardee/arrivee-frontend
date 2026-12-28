import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Text that is edited in place.
export default function InlineInput({
  className,
  ...props
}: ComponentProps<typeof Input> & { "aria-label": string }) {
  return (
    <Input
      className={cn(
        "rounded-lg border-transparent px-2 hover:border-input focus-visible:border-ring dark:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}
