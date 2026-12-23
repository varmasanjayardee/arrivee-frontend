import { ChevronRight, Lock, type LucideIcon } from "lucide-react";

export const rowClassName =
  "flex w-full items-center gap-4 px-5 py-3 text-left transition-colors";

export default function SettingsRow({
  icon: Icon,
  title,
  description,
  isComingSoon = false,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  isComingSoon?: boolean;
}) {
  const EndIcon = isComingSoon ? Lock : ChevronRight;

  return (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block font-medium ${isComingSoon ? "text-muted-foreground" : ""}`}
        >
          {title}
        </span>
        <span className="block text-sm text-muted-foreground">
          {description}
        </span>
      </span>
      <EndIcon className="size-4 shrink-0 text-muted-foreground" />
    </>
  );
}
