import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { FormSkeleton } from "./Skeletons";

export default function FormLoader<TData>({
  query: { data, error, refetch },
  children,
}: {
  query: UseQueryResult<TData>;
  children: (data: TData) => ReactNode;
}) {
  if (data) return children(data);
  if (!error) {
    return (
      <div className="px-4">
        <FormSkeleton />
      </div>
    );
  }
  return (
    <div role="alert" className="flex flex-col items-start gap-3 px-4">
      <p className="text-destructive">{error.message}</p>
      <Button variant="outline" onClick={() => refetch()}>
        Try again
      </Button>
    </div>
  );
}
