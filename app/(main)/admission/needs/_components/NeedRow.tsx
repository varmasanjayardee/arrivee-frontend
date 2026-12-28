import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApplicationDrawer } from "@/hooks/use-application-drawer";
import type { NeedItemType } from "@/lib/types";
import { formatCount, getDaysSince, joinText } from "../../_components/format";
import SendEmailButton from "../../families/[id]/_components/SendEmailButton";
import VisitActions from "../../visits/_components/VisitActions";

const LONG_WAIT = 7;

export default function NeedRow({
  item,
  canEmail,
}: {
  item: NeedItemType;
  canEmail: boolean;
}) {
  const drawer = useApplicationDrawer();
  const days = item.since ? getDaysSince(item.since) : 0;
  const open = () => drawer.open(item.family, item.application);

  return (
    <li className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
      <button
        type="button"
        onClick={open}
        className="group/need flex min-w-48 flex-1 items-center gap-3 text-left outline-none"
      >
        <UserAvatar name={item.child_name} photoUrl={null} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold group-hover/need:underline group-focus-visible/need:underline">
            {item.child_name}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {joinText(item.phone, item.parent_name)}
          </span>
          <span className="block truncate text-xs">
            {joinText(item.detail, item.grade, item.campus_name)}
          </span>
        </span>
      </button>
      {item.since && (
        <Badge variant={days >= LONG_WAIT ? "warning" : "secondary"}>
          {days > 0 ? formatCount(days, "day") : "Today"}
        </Badge>
      )}
      {item.visit ? (
        <VisitActions visit={item.visit} />
      ) : canEmail ? (
        <SendEmailButton familyId={item.family} childId={item.application} />
      ) : (
        <Button variant="outline" size="sm" onClick={open}>
          Open
        </Button>
      )}
    </li>
  );
}
