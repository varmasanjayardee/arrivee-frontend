"use client";

import { useQuery } from "@tanstack/react-query";
import DataTable from "@/app/(main)/_components/DataTable";
import { ArriveePageLoader } from "@/components/loader";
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
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Campuses and gates</h1>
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
        <ArriveePageLoader isFullScreen={false} />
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
