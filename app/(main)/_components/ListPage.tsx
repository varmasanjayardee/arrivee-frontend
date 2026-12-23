import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ArriveePageLoader } from "@/components/loader";
import { Button } from "@/components/ui/button";

export default function ListPage<TData>({
  title,
  action,
  query,
  children,
}: {
  title: string;
  action?: ReactNode;
  query: UseQueryResult<TData[]>;
  children: (data: TData[]) => ReactNode;
}) {
  const { data, error, isPlaceholderData, refetch } = query;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {action}
      </div>
      {error && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!data && !error && <ArriveePageLoader isFullScreen={false} />}
      {data && (
        <div
          aria-busy={isPlaceholderData}
          className={isPlaceholderData ? "opacity-60" : undefined}
        >
          {children(data)}
        </div>
      )}
    </div>
  );
}
