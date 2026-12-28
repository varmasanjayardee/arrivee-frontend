import type { ReactNode } from "react";
import Link from "next/link";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { useCampusHref } from "@/hooks/use-campus";

export default function FamilyLink({
  familyId,
  childId,
  name,
  description,
}: {
  familyId: number;
  childId?: number | null;
  name: string;
  description: ReactNode;
}) {
  const getHref = useCampusHref();

  return (
    <Link
      href={getHref(
        `/admission/families/${familyId}`,
        childId ? { child: String(childId) } : undefined,
      )}
      className="group/family flex max-w-72 min-w-0 items-center gap-3 rounded-lg outline-none"
    >
      <UserAvatar name={name} photoUrl={null} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold group-hover/family:underline group-focus-visible/family:underline">
          {name}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </Link>
  );
}
