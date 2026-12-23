"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import { useDebounce } from "@/hooks/use-debounce";
import { feePlansQueryFn } from "@/lib/api";
import FeeKindFilter from "./FeeKindFilter";
import FeePlanSheet from "./FeePlanSheet";
import { columns } from "./columns";

export default function FeePlans() {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [campus, setCampus] = useState("");
  const q = useDebounce(search.trim());
  const filters = {
    q: q || undefined,
    kind: kind || undefined,
    campus: campus || undefined,
  };
  const query = useQuery({
    queryKey: ["fee-plans", filters],
    queryFn: () => feePlansQueryFn(filters),
    placeholderData: keepPreviousData,
  });

  return (
    <ListPage title="Admission fees" action={<FeePlanSheet />} query={query}>
      {(data) => (
        <DataTable
          data={data}
          columns={columns}
          searchLabel="Search by campus, year or note"
          apiSearch={{ value: search, onChange: setSearch }}
          filters={
            <>
              <FeeKindFilter onChange={setKind} />
              <CampusSelect
                id="campus-filter"
                defaultLabel="All campuses"
                allowAll
                onChange={setCampus}
              />
            </>
          }
        />
      )}
    </ListPage>
  );
}
