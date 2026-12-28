"use client";

import { useQuery } from "@tanstack/react-query";
import DataTable from "@/app/(main)/_components/DataTable";
import { TableSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import { campusesQueryFn } from "@/lib/api";
import CampusSheet from "./CampusSheet";
import { columns } from "./columns";

export default function Campuses() {
  const { data, error, refetch } = useQuery({
    queryKey: ["campuses"],
    queryFn: campusesQueryFn,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Campuses and gates
        </h1>
        <CampusSheet />
      </div>
      {error ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <TableSkeleton />
      ) : data.length === 0 ? (
        <p className="text-muted-foreground">
          No campuses yet. Add your first campus.
        </p>
      ) : (
        <DataTable
          data={data}
          columns={columns}
          searchLabel="Search by name or address"
        />
      )}
    </div>
  );
}
