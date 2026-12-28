"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PackageCheck } from "lucide-react";
import DataTable, {
  PAGE_SIZE,
  type DataTableColumn,
} from "@/app/(main)/_components/DataTable";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import FormSheet from "@/app/(main)/_components/FormSheet";
import ListPage from "@/app/(main)/_components/ListPage";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import SheetButton from "@/app/(main)/_components/SheetButton";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { useDebounce } from "@/hooks/use-debounce";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { deleteDeliveryMutationFn, deliveriesQueryFn } from "@/lib/api";
import type { DeliveryType } from "@/lib/types";
import {
  formatCount,
  formatDateTime,
} from "../../admission/_components/format";
import CollectForm from "./CollectForm";
import DeliveryForm from "./DeliveryForm";

const DESCRIPTION = "Who it's for, and who brought it.";

function DeliveryActions({ delivery }: { delivery: DeliveryType }) {
  const queryClient = useQueryClient();
  const name = `parcel for ${delivery.recipient_label}`;

  return (
    <div className="flex items-center justify-end">
      {!delivery.collected_at && (
        <SheetButton
          size="sm"
          variant="outline"
          title="Hand over the parcel"
          description={`${formatCount(delivery.parcels, "parcel")} from ${delivery.courier}`}
          label={
            <>
              <PackageCheck />
              Collected
            </>
          }
        >
          {(close) => <CollectForm delivery={delivery} onSaved={close} />}
        </SheetButton>
      )}
      <FormSheet label="parcel" editName={name} description={DESCRIPTION}>
        {(close) => <DeliveryForm delivery={delivery} onSaved={close} />}
      </FormSheet>
      <DeleteButton
        name={name}
        description="It is removed from the deliveries list."
        mutationFn={() => deleteDeliveryMutationFn(delivery.id)}
        onDeleted={() =>
          queryClient.invalidateQueries({
            queryKey: ["admissions", "desk", "reception", "deliveries"],
          })
        }
      />
    </div>
  );
}

const columns: DataTableColumn<DeliveryType>[] = [
  {
    id: "for",
    header: "For",
    cell: ({ row: { original: delivery } }) => (
      <div className="flex items-center gap-3">
        <UserAvatar name={delivery.recipient_label} photoUrl={null} />
        <div>
          <p className="text-sm font-semibold">{delivery.recipient_label}</p>
          <p className="text-xs text-muted-foreground">
            {formatCount(delivery.parcels, "parcel")}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "courier",
    header: "Courier",
    cell: ({ row: { original: delivery } }) => (
      <>
        <p>{delivery.courier}</p>
        <p className="text-xs text-muted-foreground">
          {delivery.tracking_number}
        </p>
      </>
    ),
  },
  {
    id: "received",
    header: "Received",
    cell: ({ row: { original: delivery } }) => (
      <>
        <p>{formatDateTime(delivery.created_at)}</p>
        <p className="text-xs text-muted-foreground">
          {delivery.received_by_name}
        </p>
      </>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row: { original: delivery } }) =>
      delivery.collected_at ? (
        <>
          <Badge variant="success">Collected</Badge>
          <p className="mt-1 text-xs text-muted-foreground">
            {delivery.collected_by}, {formatDateTime(delivery.collected_at)}
          </p>
        </>
      ) : (
        <Badge variant="warning">Waiting</Badge>
      ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <DeliveryActions delivery={row.original} />,
  },
];

export default function Deliveries() {
  const [status, setStatus] = useState("waiting");
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const filters = { status: status || undefined, q: q || undefined };
  const { query, pages } = usePagedQuery(
    ["admissions", "desk", "reception", "deliveries", filters],
    (page) => deliveriesQueryFn(filters, page, PAGE_SIZE),
  );

  return (
    <ListPage
      title="Deliveries"
      description="Parcels left at reception for staff, until they collect them."
      query={query}
      action={
        <FormSheet label="parcel" description={DESCRIPTION}>
          {(close) => <DeliveryForm onSaved={close} />}
        </FormSheet>
      }
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          <SegmentedControl
            label="Show"
            value={status}
            onChange={setStatus}
            options={[
              { value: "waiting", label: "Waiting" },
              { value: "collected", label: "Collected" },
              { value: "", label: "All" },
            ]}
          />
          <DataTable
            data={results}
            columns={columns}
            searchLabel="Search courier, tracking or name"
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            emptyMessage="No parcels found. Add one when a courier leaves it at the desk."
          />
        </div>
      )}
    </ListPage>
  );
}
