"use client";

import { useState } from "react";
import DataTable, { PAGE_SIZE } from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { useDebounce } from "@/hooks/use-debounce";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { emailsQueryFn } from "@/lib/api";
import type { EmailFilters, MessageChannel } from "@/lib/types";
import {
  EMAIL_STATUSES,
  MESSAGE_CHANNELS,
} from "../../_components/EmailStatus";
import { columns } from "./columns";

const ALL_LABEL = "Every status";

export default function Emails() {
  const [channel, setChannel] = useState<MessageChannel>("emails");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const filters: EmailFilters = {
    status: status || undefined,
    q: q || undefined,
  };
  const { query, pages } = usePagedQuery(
    ["admissions", "emails", channel, filters],
    (page) => emailsQueryFn(channel, filters, page, PAGE_SIZE),
  );

  return (
    <ListPage
      title="Messages to families"
      description="Every email and WhatsApp message Arrivee sends families: sent, failed and why, waiting to go, or not sent because the family had already moved on."
      query={query}
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          <SegmentedControl
            label="Emails or WhatsApp"
            options={MESSAGE_CHANNELS}
            value={channel}
            onChange={(value) => setChannel(value as MessageChannel)}
          />
          <DataTable
            data={results}
            columns={columns}
            searchLabel={
              channel === "whatsapp"
                ? "Search text, number or family"
                : "Search subject, address or family"
            }
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            emptyMessage="Nothing found. Messages appear as families enquire and move through your journey."
            filters={
              <OptionSelect
                id="email-status-filter"
                ariaLabel="Filter by status"
                className="w-fit"
                defaultLabel={ALL_LABEL}
                options={[{ value: "", label: ALL_LABEL }, ...EMAIL_STATUSES]}
                onChange={setStatus}
              />
            }
          />
        </div>
      )}
    </ListPage>
  );
}
