import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ArriveePageLoader } from "@/components/loader";
import { Button } from "@/components/ui/button";

export default function QueryContent<TData>({
  query: { data, error, isPlaceholderData, refetch },
  children,
}: {
  query: UseQueryResult<TData>;
  children: (data: TData) => ReactNode;
}) {
  return (
    <>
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
    </>
  );
}
