"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import DataTable, {
  PAGE_SIZE,
  type DataTableColumn,
} from "@/app/(main)/_components/DataTable";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import FormSheet from "@/app/(main)/_components/FormSheet";
import ListPage from "@/app/(main)/_components/ListPage";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { useDebounce } from "@/hooks/use-debounce";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { deleteWatchMutationFn, watchlistQueryFn } from "@/lib/api";
import type { WatchType } from "@/lib/types";
import { formatDate } from "../../admission/_components/format";
import WatchForm from "./WatchForm";

const DESCRIPTION = "Only the school's desk staff see this list.";

function WatchActions({ person }: { person: WatchType }) {
  const queryClient = useQueryClient();

  return (
    <div className="flex justify-end">
      <FormSheet
        label="person"
        editName={person.name}
        description={DESCRIPTION}
      >
        {(close) => <WatchForm person={person} onSaved={close} />}
      </FormSheet>
      <DeleteButton
        name={person.name}
        description="They come off the watch list, and reception is no longer warned about them."
        mutationFn={() => deleteWatchMutationFn(person.id)}
        onDeleted={() =>
          queryClient.invalidateQueries({ queryKey: ["admissions", "desk"] })
        }
      />
    </div>
  );
}

const columns: DataTableColumn<WatchType>[] = [
  {
    id: "person",
    header: "Person",
    cell: ({ row: { original: person } }) => (
      <div className="flex items-center gap-3">
        <UserAvatar name={person.name} photoUrl={null} />
        <div>
          <p className="text-sm font-semibold">{person.name}</p>
          <p className="text-xs text-muted-foreground">
            {person.phone || "No mobile number"}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "reason",
    header: "Reason",
    cell: ({ row }) => (
      <p className="line-clamp-2 max-w-md min-w-48 whitespace-normal">
        {row.original.reason}
      </p>
    ),
  },
  {
    id: "added",
    header: "Added",
    cell: ({ row: { original: person } }) => (
      <>
        <p>{formatDate(person.created_at)}</p>
        <p className="text-xs text-muted-foreground">{person.added_by_name}</p>
      </>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <WatchActions person={row.original} />,
  },
];

export default function WatchList() {
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const { query, pages } = usePagedQuery(
    ["admissions", "desk", "reception", "watchlist", q],
    (page) => watchlistQueryFn(q, page, PAGE_SIZE),
  );

  return (
    <ListPage
      title="Watch list"
      description="People to stop and check before letting in. A visitor with the same mobile number or name is flagged everywhere at the desk."
      query={query}
      action={
        <FormSheet label="person" description={DESCRIPTION}>
          {(close) => <WatchForm onSaved={close} />}
        </FormSheet>
      }
    >
      {({ results }) => (
        <DataTable
          data={results}
          columns={columns}
          searchLabel="Search name, mobile or reason"
          apiSearch={{ value: search, onChange: setSearch }}
          apiPages={pages}
          emptyMessage="Nobody found on the watch list."
        />
      )}
    </ListPage>
  );
}
