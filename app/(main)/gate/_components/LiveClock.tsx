import { useNow } from "@/hooks/use-now";

export default function LiveClock() {
  const now = new Date(useNow(1000));

  return (
    <p className="flex h-9 items-center gap-2.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground">
      <span aria-hidden className="relative flex size-2">
        <span className="absolute size-full rounded-full bg-chart-3 opacity-70 motion-safe:animate-ping" />
        <span className="size-full rounded-full bg-chart-3" />
      </span>
      <span className="tabular-nums">
        {now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}
      </span>
      <span className="hidden opacity-70 sm:inline">
        {now.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
        })}
      </span>
    </p>
  );
}
