import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import QueryContent from "./QueryContent";

export default function ListPage<TData>({
  title,
  description,
  action,
  query,
  skeleton,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  query: UseQueryResult<TData>;
  skeleton?: ReactNode;
  children: (data: TData) => ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          {description && (
            <p className="mt-1 max-w-prose text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <QueryContent query={query} skeleton={skeleton}>
        {children}
      </QueryContent>
    </div>
  );
}
