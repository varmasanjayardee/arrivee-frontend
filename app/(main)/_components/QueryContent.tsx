import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "./Skeletons";

export default function QueryContent<TData>({
  query: { data, error, isPlaceholderData, refetch },
  skeleton = <TableSkeleton />,
  children,
}: {
  query: Pick<UseQueryResult<TData>, "data" | "error" | "isPlaceholderData"> & {
    refetch: () => unknown;
  };
  skeleton?: ReactNode;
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
      {!data && !error && skeleton}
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
