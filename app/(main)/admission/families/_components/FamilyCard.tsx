import Link from "next/link";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { useCampusHref } from "@/hooks/use-campus";
import type { FamilyCardType } from "@/lib/types";
import { getStatusVariant } from "../../_components/ApplicationStatus";
import { formatAge } from "../../_components/format";

export default function FamilyCard({
  family: { id, parent, locality, last_activity, children },
}: {
  family: FamilyCardType;
}) {
  const getHref = useCampusHref();
  const campuses = [
    ...new Set(children.map(({ campus_name }) => campus_name).filter(Boolean)),
  ];

  return (
    <Link
      href={getHref(`/admission/families/${id}`)}
      className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 text-sm transition-colors outline-none hover:border-highlight focus-visible:border-highlight"
    >
      <span className="flex items-center gap-3">
        <UserAvatar name={parent} photoUrl={null} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{parent}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {campuses.join(", ") || "Campus not chosen"}
          </span>
        </span>
      </span>
      {children.map((child) => (
        <span
          key={child.id}
          className="flex items-center justify-between gap-2"
        >
          <span className="truncate">
            <span className="text-sm font-semibold">
              {child.child || "Child not named yet"}
            </span>{" "}
            <span className="text-muted-foreground">{child.grade}</span>
          </span>
          <Badge variant={getStatusVariant(child.status)}>
            {child.label}
            {child.status === "in_progress" &&
              ` · ${child.step}/${child.steps_total}`}
          </Badge>
        </span>
      ))}
      <span className="mt-auto truncate text-xs text-muted-foreground">
        {locality && `${locality} · `}Last activity{" "}
        {formatAge(last_activity).toLowerCase()}
      </span>
    </Link>
  );
}
