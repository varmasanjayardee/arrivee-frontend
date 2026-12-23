"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import { useDebounce } from "@/hooks/use-debounce";
import { staffQueryFn } from "@/lib/api";
import type { StaffKind } from "@/lib/types";
import StaffSheet from "./StaffSheet";
import { STAFF_TEXT } from "./staff";
import { staffColumns } from "./staffColumns";

export default function StaffTeam({ kind }: { kind: StaffKind }) {
  const [search, setSearch] = useState("");
  const [campus, setCampus] = useState("");
  const q = useDebounce(search.trim());
  const filters = { kind, q: q || undefined, campus: campus || undefined };
  const query = useQuery({
    queryKey: ["staff", filters],
    queryFn: () => staffQueryFn(filters),
    placeholderData: keepPreviousData,
  });

  return (
    <ListPage
      title={STAFF_TEXT[kind].title}
      action={<StaffSheet kind={kind} />}
      query={query}
    >
      {(data) => (
        <DataTable
          data={data}
          columns={staffColumns[kind]}
          searchLabel="Search name, phone, email or ID"
          apiSearch={{ value: search, onChange: setSearch }}
          filters={
            <CampusSelect
              id="campus-filter"
              defaultLabel="All campuses"
              allowAll
              onChange={setCampus}
            />
          }
        />
      )}
    </ListPage>
  );
}
