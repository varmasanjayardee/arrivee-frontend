import { useState } from "react";
import DataTable, { PAGE_SIZE } from "@/app/(main)/_components/DataTable";
import DeleteSelected from "@/app/(main)/_components/DeleteSelected";
import ListPage from "@/app/(main)/_components/ListPage";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { useCampus } from "@/hooks/use-campus";
import { useDebounce } from "@/hooks/use-debounce";
import { useJourneyStages } from "@/hooks/use-journey-stages";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { applicationsQueryFn, deleteApplicationMutationFn } from "@/lib/api";
import type { ApplicationFilters } from "@/lib/types";
import { APPLICATION_STATUSES } from "../../_components/ApplicationStatus";
import { columns } from "./columns";

export default function ApplicationList({
  initialStage,
  initialStep,
}: {
  initialStage: string;
  initialStep: string;
}) {
  const campus = useCampus();
  const [stage, setStage] = useState(initialStage);
  const [picked, setPicked] = useState(initialStep);
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const { data: stages = [], error: stagesError } = useJourneyStages();
  const filters: ApplicationFilters = {
    campus: campus || undefined,
    q: q || undefined,
    stage: stage || undefined,
    [stage ? "step" : "status"]: picked || undefined,
  };
  const { query, pages } = usePagedQuery(
    ["admissions", "applications", filters],
    (page) => applicationsQueryFn(filters, page, PAGE_SIZE),
  );

  const steps = stages.find(({ id }) => id === stage)?.steps ?? [];
  const allLabel = stage ? "Every step" : "Every status";
  const options = stage
    ? steps.map(({ id, title, n }) => ({ value: id, label: `${title} (${n})` }))
    : APPLICATION_STATUSES;

  function handleStageChange(value: string) {
    setStage(value);
    setPicked("");
  }

  return (
    <ListPage
      title="Applications"
      description="Every child applying, in the order of your journey. Pick a stage to see who is on each of its steps."
      query={query}
    >
      {({ results }) => (
        <div className="flex flex-col gap-4">
          {stagesError && (
            <p role="alert" className="text-sm text-destructive">
              {stagesError.message}
            </p>
          )}
          <SegmentedControl
            label="Stage"
            value={stage}
            onChange={handleStageChange}
            options={[
              { value: "", label: "All" },
              ...stages.map(({ id, label, steps }) => ({
                value: id,
                label,
                count: steps.reduce((total, step) => total + step.n, 0),
              })),
            ]}
          />
          <DataTable
            data={results}
            columns={columns}
            searchLabel="Search child, parent or reference"
            apiSearch={{ value: search, onChange: setSearch }}
            apiPages={pages}
            emptyMessage="No applications found. They start when a child is added to a family."
            filters={
              (!stage || steps.length > 1) && (
                <OptionSelect
                  key={stage}
                  id="application-filter"
                  ariaLabel={stage ? "Filter by step" : "Filter by status"}
                  className="w-fit"
                  defaultValue={picked}
                  defaultLabel={allLabel}
                  options={[{ value: "", label: allLabel }, ...options]}
                  onChange={setPicked}
                />
              )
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
        </div>
      )}
    </ListPage>
  );
}
