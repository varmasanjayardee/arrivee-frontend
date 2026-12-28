import { useState } from "react";
import { Upload } from "lucide-react";
import DataTable, { PAGE_SIZE } from "@/app/(main)/_components/DataTable";
import DeleteSelected from "@/app/(main)/_components/DeleteSelected";
import FormSheet from "@/app/(main)/_components/FormSheet";
import ListPage from "@/app/(main)/_components/ListPage";
import { TableSkeleton } from "@/app/(main)/_components/Skeletons";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { useAuthContext } from "@/context/auth-provider";
import { useDebounce } from "@/hooks/use-debounce";
import { useLeadOptions } from "@/hooks/use-lead-options";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { deleteLeadMutationFn, leadsQueryFn } from "@/lib/api";
import type { LeadFilters } from "@/lib/types";
import AssignSelected from "./AssignSelected";
import LeadForm from "./LeadForm";
import LeadSummary from "./LeadSummary";
import LeadUpload from "./LeadUpload";
import { columns } from "./columns";
import { ADMIN_VIEWS, COUNSELLOR_VIEWS, HEATS } from "./options";

export default function LeadList({ campus }: { campus: string }) {
  const { data: auth } = useAuthContext();
  const isAdmin = auth?.user.desk === "admin";
  const views = isAdmin ? ADMIN_VIEWS : COUNSELLOR_VIEWS;
  const [view, setView] = useState(views[0].value);
  const [picked, setPicked] = useState<LeadFilters>({});
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const { data: options } = useLeadOptions();
  const filters: LeadFilters = {
    campus: campus || undefined,
    q: q || undefined,
    ...picked,
    ...views.find(({ value }) => value === view)?.filters,
  };
  const { query, pages } = usePagedQuery(
    ["admissions", "leads", filters],
    (page) => leadsQueryFn(filters, page, PAGE_SIZE),
  );

  const selects = [
    { name: "status", all: "Every status", options: options?.statuses },
    { name: "heat", all: "Hot to cool", options: HEATS },
    { name: "source", all: "Every source", options: options?.sources },
    ...(isAdmin && view !== "free"
      ? [
          {
            name: "counsellor",
            all: "Every counsellor",
            options: options?.counsellors
              .filter((person) => !campus || String(person.campus) === campus)
              .map(({ id, name }) => ({ value: String(id), label: name })),
          },
        ]
      : []),
  ];

  return (
    <ListPage
      skeleton={<TableSkeleton stats={4} />}
      title="Leads"
      description="Every family that has asked about admission, most points first. A lead becomes an application when a child is added."
      action={
        <div className="flex flex-wrap gap-2">
          <SheetButton
            title="Upload leads"
            description="Add many leads at once from an Excel file."
            variant="outline"
            label={
              <>
                <Upload />
                Upload leads
              </>
            }
          >
            {(close) => <LeadUpload onClose={close} />}
          </SheetButton>
          <FormSheet
            label="lead"
            description="A walk-in, a call or a message. You can add their child next."
          >
            {(close) => <LeadForm onSaved={close} />}
          </FormSheet>
        </div>
      }
      query={query}
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          <LeadSummary campus={campus} isAdmin={isAdmin} />
          <SegmentedControl
            label="Which leads"
            options={views}
            value={view}
            onChange={setView}
          />
          <DataTable
            data={results}
            columns={columns}
            searchLabel="Search parent, phone or email"
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            emptyMessage={
              view === "calls"
                ? "No calls to make. New leads and follow-ups due today show here."
                : "No leads found."
            }
            filters={selects.map(({ name, all, options }) => (
              <OptionSelect
                key={name}
                id={`${name}-filter`}
                ariaLabel={`Filter by ${name}`}
                className="w-fit"
                defaultLabel={all}
                options={options && [{ value: "", label: all }, ...options]}
                onChange={(value) =>
                  setPicked({ ...picked, [name]: value || undefined })
                }
              />
            ))}
            selectionActions={(families) => (
              <>
                {isAdmin && <AssignSelected families={families} />}
                <DeleteSelected
                  ids={families.map(({ id }) => id)}
                  noun="lead"
                  description="The families and their applications leave every list."
                  queryKey={["admissions"]}
                  mutationFn={deleteLeadMutationFn}
                />
              </>
            )}
          />
        </div>
      )}
    </ListPage>
  );
}
