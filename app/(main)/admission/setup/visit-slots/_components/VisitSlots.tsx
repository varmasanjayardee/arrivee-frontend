"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import { useDebounce } from "@/hooks/use-debounce";
import { visitSlotsQueryFn } from "@/lib/api";
import DeleteSelectedSlots from "./DeleteSelectedSlots";
import VisitSlotSheet from "./VisitSlotSheet";
import { columns } from "./columns";

export default function VisitSlots() {
  const [search, setSearch] = useState("");
  const [campus, setCampus] = useState("");
  const q = useDebounce(search.trim());
  const filters = { q: q || undefined, campus: campus || undefined };
  const query = useQuery({
    queryKey: ["visit-slots", filters],
    queryFn: () => visitSlotsQueryFn(filters),
    placeholderData: keepPreviousData,
  });

  return (
    <ListPage title="Visit slots" action={<VisitSlotSheet />} query={query}>
      {(data) => (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            {data.length === 0 && !q && !campus
              ? "There are no upcoming slots, so families can't book a visit yet."
              : "Upcoming times families can book. Each booking shows for that campus's gate guards and reception on the day."}
          </p>
          <DataTable
            data={data}
            columns={columns}
            searchLabel="Search by campus or gate"
            apiSearch={{ value: search, onChange: setSearch }}
            selectionActions={(slots) => <DeleteSelectedSlots slots={slots} />}
            filters={
              <CampusSelect
                id="campus-filter"
                defaultLabel="All campuses"
                allowAll
                onChange={setCampus}
              />
            }
          />
        </div>
      )}
    </ListPage>
  );
}
