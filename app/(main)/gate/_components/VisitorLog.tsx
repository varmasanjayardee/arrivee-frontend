"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Download, UserPlus } from "lucide-react";
import DataTable, { PAGE_SIZE } from "@/app/(main)/_components/DataTable";
import DownloadButton from "@/app/(main)/_components/DownloadButton";
import ListPage from "@/app/(main)/_components/ListPage";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { deskVisitsPageQueryFn, visitorsExportQueryFn } from "@/lib/api";
import OptionFilter from "./OptionFilter";
import { columns } from "./visitorColumns";

const PERIODS = [
  { value: "", label: "Today" },
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Earlier" },
  { value: "all", label: "All" },
];

function VisitorList({ initialStatus }: { initialStatus: string }) {
  const area = useDeskArea();
  const router = useRouter();
  const [when, setWhen] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [purpose, setPurpose] = useState("");
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const filters = {
    when: when || undefined,
    status: status || undefined,
    purpose: purpose || undefined,
    q: q || undefined,
  };
  const { query, pages } = usePagedQuery(
    ["admissions", "desk", area, "log", filters],
    (page) => deskVisitsPageQueryFn(area, filters, page, PAGE_SIZE),
  );

  return (
    <ListPage
      title={area === "reception" ? "Visitor log" : "Visitors"}
      description="Families on their visit day, parents, meetings, deliveries and contractors."
      query={query}
      action={
        <div className="flex flex-wrap gap-2">
          {area === "reception" && (
            <DownloadButton
              variant="outline"
              icon={<Download />}
              queryFn={() => visitorsExportQueryFn(filters)}
            >
              Download CSV
            </DownloadButton>
          )}
          <Button nativeButton={false} render={<Link href={`/${area}/add`} />}>
            <UserPlus />
            Add a visitor
          </Button>
        </div>
      }
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          <SegmentedControl
            label="When"
            options={PERIODS}
            value={when}
            onChange={setWhen}
          />
          <DataTable
            data={results}
            columns={columns}
            onRowClick={({ id }) => router.push(`/${area}/visitors/${id}`)}
            searchLabel="Search name, mobile, company or pass"
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            filters={
              <>
                <OptionFilter
                  name="statuses"
                  label="Filter by status"
                  allLabel="Every status"
                  defaultValue={initialStatus}
                  onChange={setStatus}
                />
                <OptionFilter
                  name="all_purposes"
                  label="Filter by purpose"
                  allLabel="Every purpose"
                  onChange={setPurpose}
                />
              </>
            }
            emptyMessage="No visitors found. Visitors you add, and families booked for a visit, show here."
          />
        </div>
      )}
    </ListPage>
  );
}

export default function VisitorLog() {
  const status = useSearchParams().get("status") ?? "";

  return <VisitorList key={status} initialStatus={status} />;
}
