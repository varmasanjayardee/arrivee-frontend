import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import PageHeader from "./PageHeader";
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
      <PageHeader title={title} description={description} action={action} />
      <QueryContent query={query} skeleton={skeleton}>
        {children}
      </QueryContent>
    </div>
  );
}
