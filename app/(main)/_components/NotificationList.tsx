import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  markAllNotificationsReadMutationFn,
  markNotificationReadMutationFn,
  notificationsQueryFn,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import QueryContent from "./QueryContent";
import { FormSkeleton } from "./Skeletons";

export default function NotificationList({
  unreadCount,
}: {
  unreadCount: number;
}) {
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ["notifications", "list"],
    queryFn: ({ pageParam }) => notificationsQueryFn(pageParam),
    initialPageParam: "",
    getNextPageParam: ({ next }) =>
      next && new URL(next).searchParams.get("cursor"),
    select: ({ pages }) => pages.flatMap(({ results }) => results),
  });
  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  const read = useMutation({
    mutationFn: markNotificationReadMutationFn,
    onSuccess,
  });
  const readAll = useMutation({
    mutationFn: markAllNotificationsReadMutationFn,
    onSuccess,
  });
  const error = read.error ?? readAll.error;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-6">
      {unreadCount > 0 && (
        <Button
          variant="outline"
          className="self-start"
          disabled={readAll.isPending}
          onClick={() => readAll.mutate()}
        >
          {readAll.isPending ? "Marking..." : "Mark all as read"}
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>
      )}
      <QueryContent query={query} skeleton={<FormSkeleton />}>
        {(notifications) =>
          notifications.length === 0 ? (
            <p className="text-muted-foreground">
              No notifications yet. New ones will show here.
            </p>
          ) : (
            <ul className="divide-y rounded-xl border">
              {notifications.map(({ id, title, body, is_read, created_at }) => (
                <li key={id}>
                  <button
                    type="button"
                    disabled={is_read}
                    onClick={() => read.mutate(id)}
                    className="flex w-full items-start gap-3 p-4 text-left text-sm transition-colors outline-none enabled:hover:bg-muted focus-visible:bg-muted"
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        !is_read && "bg-highlight",
                      )}
                    />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className={cn(!is_read && "font-semibold")}>
                        {title}
                        {!is_read && <span className="sr-only">, unread</span>}
                      </span>
                      <span className="text-muted-foreground">{body}</span>
                      <time
                        dateTime={created_at}
                        className="text-xs text-muted-foreground"
                      >
                        {new Date(created_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </time>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )
        }
      </QueryContent>
      {query.hasNextPage && (
        <Button
          variant="outline"
          disabled={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        >
          {query.isFetchingNextPage ? "Loading..." : "Show more"}
        </Button>
      )}
    </div>
  );
}
