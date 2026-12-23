import { cn } from "@/lib/utils";

export default function SegmentedControl({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit max-w-full min-w-0 gap-0.5 overflow-x-auto rounded-full bg-secondary p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "h-8 shrink-0 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:underline",
            option.value === value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span className="ml-1.5 tabular-nums opacity-70">
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
