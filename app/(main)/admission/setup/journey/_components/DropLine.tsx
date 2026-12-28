import { cn } from "@/lib/utils";

export default function DropLine({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-2 -top-px z-20 h-0.5 rounded-full bg-highlight",
        className,
      )}
    />
  );
}
