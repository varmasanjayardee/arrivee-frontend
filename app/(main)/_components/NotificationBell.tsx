import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { unreadCountQueryFn } from "@/lib/api";
import NotificationList from "./NotificationList";
import SheetButton from "./SheetButton";

export default function NotificationBell() {
  const { data: count = 0 } = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: unreadCountQueryFn,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  return (
    <SheetButton
      variant="outline"
      size="icon"
      className="relative"
      aria-label={
        count > 0 ? `Notifications, ${count} unread` : "Notifications"
      }
      title="Notifications"
      description="Your latest updates, newest first."
      label={
        <>
          <Bell />
          {count > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-semibold text-white tabular-nums">
              {count > 99 ? "99+" : count}
            </span>
          )}
        </>
      }
    >
      {() => <NotificationList unreadCount={count} />}
    </SheetButton>
  );
}
