"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useDebounce } from "@/hooks/use-debounce";
import { academicYearsQueryFn } from "@/lib/api";
import AcademicYearSheet from "./AcademicYearSheet";
import { columns } from "./columns";

const STATUSES = [
  { value: "", label: "All statuses" },
  { value: "open", label: "Open for admission" },
  { value: "closed", label: "Admission closed" },
  { value: "inactive", label: "Inactive" },
];

export default function AcademicYears() {
  const [search, setSearch] = useState("");
  const [campus, setCampus] = useState("");
  const [status, setStatus] = useState("");
  const q = useDebounce(search.trim());
  const filters = {
    q: q || undefined,
    campus: campus || undefined,
    status: status || undefined,
  };
  const query = useQuery({
    queryKey: ["academic-years", filters],
    queryFn: () => academicYearsQueryFn(filters),
    placeholderData: keepPreviousData,
  });

  return (
    <ListPage
      title="Academic years"
      action={<AcademicYearSheet />}
      query={query}
    >
      {(data) => (
        <DataTable
          data={data}
          columns={columns}
          searchLabel="Search by year or campus"
          apiSearch={{ value: search, onChange: setSearch }}
          filters={
            <>
              <CampusSelect
                id="campus-filter"
                defaultLabel="All campuses"
                allowAll
                onChange={setCampus}
              />
              <OptionSelect
                id="status-filter"
                ariaLabel="Filter by status"
                className="w-44"
                options={STATUSES}
                onChange={setStatus}
              />
            </>
          }
        />
      )}
    </ListPage>
  );
}
