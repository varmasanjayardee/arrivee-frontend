"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import DataTable from "@/app/(main)/_components/DataTable";
import DeleteSelected from "@/app/(main)/_components/DeleteSelected";
import ListPage from "@/app/(main)/_components/ListPage";
import { useDebounce } from "@/hooks/use-debounce";
import { deleteVisitSlotMutationFn, visitSlotsQueryFn } from "@/lib/api";
import VisitSlotSheet from "./VisitSlotSheet";
import { columns } from "./columns";

export default function VisitSlots({ title = "Visit slots" }) {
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
    <ListPage title={title} action={<VisitSlotSheet />} query={query}>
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
            selectionActions={(slots) => (
              <DeleteSelected
                ids={slots.map((slot) => slot.id)}
                noun="slot"
                description="This can't be undone. Slots that families have booked are kept."
                queryKey={["visit-slots"]}
                mutationFn={deleteVisitSlotMutationFn}
              />
            )}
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
