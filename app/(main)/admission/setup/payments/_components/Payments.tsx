"use client";

import { useQuery } from "@tanstack/react-query";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import { campusesQueryFn } from "@/lib/api";
import { columns } from "./columns";

export default function Payments() {
  const query = useQuery({
    queryKey: ["campuses"],
    queryFn: campusesQueryFn,
  });

  return (
    <ListPage title="Payments" query={query}>
      {(data) => (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            How families pay the application and admission fees. Each campus has
            its own gateway, bank account and receipt.
          </p>
          <DataTable
            data={data}
            columns={columns}
            searchLabel="Search by name or address"
          />
        </div>
      )}
    </ListPage>
  );
}
