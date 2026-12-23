import { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import DataTable, { PAGE_SIZE } from "@/app/(main)/_components/DataTable";
import DeleteSelected from "@/app/(main)/_components/DeleteSelected";
import DownloadButton from "@/app/(main)/_components/DownloadButton";
import ListPage from "@/app/(main)/_components/ListPage";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { useApplicationDrawer } from "@/hooks/use-application-drawer";
import { useDebounce } from "@/hooks/use-debounce";
import { useJourneyStages } from "@/hooks/use-journey-stages";
import { useNavCounts } from "@/hooks/use-nav-counts";
import { usePagedQuery } from "@/hooks/use-paged-query";
import {
  applicationsExportQueryFn,
  applicationsQueryFn,
  deleteApplicationMutationFn,
} from "@/lib/api";
import type { ApplicationFilters } from "@/lib/types";
import { APPLICATION_STATUSES } from "../../_components/ApplicationStatus";
import ApplicationDrawer from "./ApplicationDrawer";
import GradeFilter from "./GradeFilter";
import { columns } from "./columns";

const SORTS = [
  { value: "recent", label: "Recent activity" },
  { value: "quiet", label: "Quiet the longest" },
  { value: "new", label: "Newest first" },
  { value: "step", label: "Furthest step" },
];

export default function ApplicationList({
  campus,
  initialStep,
}: {
  campus: string;
  initialStep: string;
}) {
  const [step, setStep] = useState(initialStep);
  const [grade, setGrade] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState(SORTS[0].value);
  const [search, setSearch] = useState("");
  const drawer = useApplicationDrawer();
  const q = useDebounce(search.trim());
  const { data: stages = [], error: stagesError } = useJourneyStages();
  const { data: counts } = useNavCounts();
  const filters: ApplicationFilters = {
    campus: campus || undefined,
    q: q || undefined,
    step: step || undefined,
    grade: grade || undefined,
    status: status || undefined,
    sort,
  };
  const { query, pages } = usePagedQuery(
    ["admissions", "applications", filters],
    (page) => applicationsQueryFn(filters, page, PAGE_SIZE),
  );

  return (
    <ListPage
      title="Applications"
      description="Every child applying, in the order of your journey. Pick a step to see who is on it."
      query={query}
      action={
        <DownloadButton
          variant="outline"
          icon={<FileSpreadsheet />}
          queryFn={() => applicationsExportQueryFn(filters)}
        >
          Export to Excel
        </DownloadButton>
      }
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          {stagesError && (
            <p role="alert" className="text-sm text-destructive">
              {stagesError.message}
            </p>
          )}
          <SegmentedControl
            label="Step"
            isWrapped
            value={step}
            onChange={setStep}
            options={[
              { value: "", label: "All", count: counts?.applications },
              ...stages
                .flatMap(({ steps }) => steps)
                .map(({ id, title, n }, index) => ({
                  value: id,
                  label: `${index + 1} ${title}`,
                  count: n,
                })),
            ]}
          />
          <DataTable
            data={results}
            onRowClick={({ family, id }) => drawer.open(family, id)}
            columns={columns}
            searchLabel="Search child, parent or reference"
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            emptyMessage="No applications found. They start when a child is added to a family."
            filters={
              <>
                <GradeFilter onChange={setGrade} />
                <OptionSelect
                  id="status-filter"
                  ariaLabel="Filter by status"
                  className="w-fit"
                  defaultLabel="Every status"
                  options={[
                    { value: "", label: "Every status" },
                    ...APPLICATION_STATUSES,
                  ]}
                  onChange={setStatus}
                />
                <OptionSelect
                  id="sort"
                  ariaLabel="Sort by"
                  className="w-fit"
                  defaultValue={sort}
                  options={SORTS}
                  onChange={setSort}
                />
              </>
            }
            selectionActions={(applications) => (
              <DeleteSelected
                ids={applications.map(({ id }) => id)}
                noun="application"
                description="They leave every list. The families stay under Leads."
                queryKey={["admissions"]}
                mutationFn={deleteApplicationMutationFn}
              />
            )}
          />
          <ApplicationDrawer />
        </div>
      )}
    </ListPage>
  );
}
