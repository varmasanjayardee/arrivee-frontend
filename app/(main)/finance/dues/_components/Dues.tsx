"use client";

import { useState } from "react";
import DataTable, { PAGE_SIZE } from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import { useDebounce } from "@/hooks/use-debounce";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { feeDuesQueryFn } from "@/lib/api";
import type { FinanceFilters } from "@/lib/types";
import Filters from "../../_components/Filters";
import { columns } from "./columns";

export default function Dues() {
  const [picked, setPicked] = useState<FinanceFilters>({});
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const filters = { ...picked, q: q || undefined };
  const { query, pages } = usePagedQuery(
    ["admissions", "finance", "dues", filters],
    (page) => feeDuesQueryFn(filters, page, PAGE_SIZE),
  );

  return (
    <ListPage
      title="Fees to collect"
      description="Children who have reached a fee and not paid it, waiting longest first. Record a payment when a family pays at the desk."
      query={query}
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          <Filters value={picked} onChange={setPicked} />
          <DataTable
            data={results}
            columns={columns}
            searchLabel="Search child, parent or reference"
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            emptyMessage="No fees to collect. Children appear here when they reach a fee step."
          />
        </div>
      )}
    </ListPage>
  );
}
