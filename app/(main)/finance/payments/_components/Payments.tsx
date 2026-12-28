"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Coins, FileSpreadsheet } from "lucide-react";
import DataTable, { PAGE_SIZE } from "@/app/(main)/_components/DataTable";
import DownloadButton from "@/app/(main)/_components/DownloadButton";
import ListPage from "@/app/(main)/_components/ListPage";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { useFinanceSummary } from "@/hooks/use-finance-summary";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { feePaymentsExportQueryFn, feePaymentsQueryFn } from "@/lib/api";
import type { FeePaymentFilters } from "@/lib/types";
import Filters from "../../_components/Filters";
import PaymentDrawer from "./PaymentDrawer";
import { columns } from "./columns";

function PaymentList({ initialStatus }: { initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus);
  const [picked, setPicked] = useState<FeePaymentFilters>({});
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(0);
  const q = useDebounce(search.trim());
  const shared = { ...picked, q: q || undefined };
  const filters = { ...shared, status: status || undefined };
  const { data: summary } = useFinanceSummary(shared);
  const { query, pages } = usePagedQuery(
    ["admissions", "finance", "payments", filters],
    (page) => feePaymentsQueryFn(filters, page, PAGE_SIZE),
  );

  return (
    <ListPage
      title="Payments"
      description="Every application and admission fee. Click a payment to see its receipt and check it."
      query={query}
      action={
        <div className="flex flex-wrap gap-2">
          <DownloadButton
            variant="outline"
            icon={<FileSpreadsheet />}
            queryFn={() => feePaymentsExportQueryFn(filters)}
          >
            Export to Excel
          </DownloadButton>
          <Button nativeButton={false} render={<Link href="/finance/dues" />}>
            <Coins />
            Record a payment
          </Button>
        </div>
      }
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          <SegmentedControl
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: "All" },
              {
                value: "pending",
                label: "To check",
                count: summary?.to_check.count,
              },
              {
                value: "success",
                label: "Paid",
                count: summary?.received.count,
              },
              {
                value: "failed",
                label: "Not accepted",
                count: summary?.rejected.count,
              },
              { value: "cancelled", label: "Cancelled" },
            ]}
          />
          <Filters value={picked} hasPaymentFilters onChange={setPicked} />
          <DataTable
            data={results}
            columns={columns}
            onRowClick={({ id }) => setOpenId(id)}
            searchLabel="Search child, parent or transaction"
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            emptyMessage={
              status === "pending"
                ? "No receipts to check."
                : "No payments found. They appear when a family pays or sends a receipt."
            }
          />
          <PaymentDrawer id={openId} onClose={() => setOpenId(0)} />
        </div>
      )}
    </ListPage>
  );
}

export default function Payments() {
  const status = useSearchParams().get("status") ?? "";

  return <PaymentList key={status} initialStatus={status} />;
}
