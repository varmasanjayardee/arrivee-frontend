import { ChevronRight, Lock, type LucideIcon } from "lucide-react";

export const ROW_CLASS =
  "flex h-15 w-full items-center gap-4.5 px-4.5 text-left text-[0.9375rem] transition-colors";

export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
      <Icon className="size-4" />
    </span>
  );
}

export default function SettingsRow({
  icon,
  title,
  isComingSoon = false,
}: {
  icon: LucideIcon;
  title: string;
  isComingSoon?: boolean;
}) {
  return (
    <>
      <IconTile icon={icon} />
      <span
        className={`min-w-0 flex-1 truncate ${isComingSoon ? "text-muted-foreground" : ""}`}
      >
        {title}
      </span>
      {isComingSoon ? (
        <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          Coming soon
          <Lock className="size-4" />
        </span>
      ) : (
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
      )}
    </>
  );
}
