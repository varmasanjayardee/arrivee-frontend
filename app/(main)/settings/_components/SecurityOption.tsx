import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SecurityOption({
  icon: Icon,
  title,
  description,
  isDestructive = false,
  ...props
}: ComponentProps<"button"> & {
  icon: LucideIcon;
  title: string;
  description: string;
  isDestructive?: boolean;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full cursor-pointer items-center gap-4 rounded-2xl border p-5 text-left transition-colors hover:bg-muted disabled:opacity-50",
        isDestructive &&
          "border-destructive/20 bg-destructive/5 hover:bg-destructive/10",
      )}
      {...props}
    >
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-xl",
          isDestructive ? "bg-destructive/10 text-destructive" : "bg-muted",
        )}
      >
        <Icon className="size-5" />
      </span>
      <span>
        <span className="block text-[0.9375rem] font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">
          {description}
        </span>
      </span>
    </button>
  );
}
