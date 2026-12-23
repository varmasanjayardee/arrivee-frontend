import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const range = (length: number) => Array.from({ length }, (_, index) => index);

function Loading({ children }: { children: ReactNode }) {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-4">
      {children}
    </div>
  );
}

function Rows({ count }: { count: number }) {
  return (
    <div className="divide-y rounded-xl border bg-card">
      {range(count).map((row) => (
        <div key={row} className="flex items-center gap-4 px-4 py-3">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-40 max-w-full" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="hidden h-3.5 w-28 sm:block" />
          <Skeleton className="hidden h-3.5 w-24 md:block" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ stats = 0 }: { stats?: number }) {
  return (
    <Loading>
      {stats > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {range(stats).map((stat) => (
            <div
              key={stat}
              className="flex flex-col gap-3 rounded-xl border bg-card p-5"
            >
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-7 w-14" />
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 w-80 max-w-full rounded-full" />
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
      <Rows count={8} />
    </Loading>
  );
}

export function CardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Loading>
      <div className="grid gap-4 md:grid-cols-2">
        {range(count).map((card) => (
          <div
            key={card}
            className="flex flex-col gap-4 rounded-xl border bg-card p-6"
          >
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3.5 w-3/5" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

export function FileSkeleton() {
  return (
    <Loading>
      <div className="flex items-center gap-4">
        <Skeleton className="size-12 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-48 max-w-full" />
          <Skeleton className="h-3.5 w-64 max-w-full" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {range(3).map((button) => (
          <Skeleton key={button} className="h-9 w-32 rounded-full" />
        ))}
      </div>
      <Skeleton className="h-52 rounded-xl" />
      <Rows count={4} />
    </Loading>
  );
}

export function FormSkeleton() {
  return (
    <Loading>
      {range(4).map((field) => (
        <div key={field} className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-9 w-full rounded-full" />
        </div>
      ))}
    </Loading>
  );
}

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-52" />
      <TableSkeleton />
    </div>
  );
}
