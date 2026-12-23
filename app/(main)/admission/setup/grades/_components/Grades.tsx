"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import CampusSelect from "@/app/(main)/_components/CampusSelect";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useDebounce } from "@/hooks/use-debounce";
import { gradesQueryFn } from "@/lib/api";
import GradeSheet from "./GradeSheet";
import { columns, reorderColumns } from "./columns";
import { STAGES } from "./stages";

const STAGE_FILTERS = [{ value: "", label: "All stages" }, ...STAGES];

export default function Grades() {
  const [search, setSearch] = useState("");
  const [campus, setCampus] = useState("");
  const [stage, setStage] = useState("");
  const q = useDebounce(search.trim());
  const filters = {
    q: q || undefined,
    campus: campus || undefined,
    stage: stage || undefined,
  };
  const query = useQuery({
    queryKey: ["grades", filters],
    queryFn: () => gradesQueryFn(filters),
    placeholderData: keepPreviousData,
  });
  // The reorder API needs every grade of one campus.
  const canReorder = !!campus && !q && !stage && !query.isPlaceholderData;

  return (
    <ListPage title="Grades" action={<GradeSheet />} query={query}>
      {(data) => (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            {canReorder
              ? "Families see the grades in this order. Use the arrows to change it."
              : "Choose a campus, with no search or stage, to change the order families see."}
          </p>
          <DataTable
            data={data}
            columns={canReorder ? reorderColumns : columns}
            searchLabel="Search by grade or campus"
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
                  id="stage-filter"
                  ariaLabel="Filter by stage"
                  className="w-52"
                  options={STAGE_FILTERS}
                  onChange={setStage}
                />
              </>
            }
          />
        </div>
      )}
    </ListPage>
  );
}
