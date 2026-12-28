import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import QueryContent from "@/app/(main)/_components/QueryContent";
import SearchInput from "@/app/(main)/_components/SearchInput";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { deskVisitsPageQueryFn } from "@/lib/api";
import Section from "../../admission/_components/Section";
import VisitRows from "./VisitRows";

const RESULTS = 8;

export default function VisitSearch() {
  const area = useDeskArea();
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const isSearching = q.length >= 2;
  const query = useQuery({
    queryKey: ["admissions", "desk", area, "search", q],
    queryFn: () => deskVisitsPageQueryFn(area, { when: "all", q }, 1, RESULTS),
    enabled: isSearching,
    placeholderData: keepPreviousData,
  });

  return (
    <Section title="Find a visitor">
      <SearchInput
        label="Name, mobile or pass code"
        value={search}
        onChange={setSearch}
      />
      {isSearching && (
        <QueryContent query={query} skeleton={<Skeleton className="h-12" />}>
          {({ results }) =>
            results.length > 0 ? (
              <VisitRows visits={results} />
            ) : (
              <p className="text-muted-foreground">
                No visitor matches “{q}”. Try their mobile number or pass code.
              </p>
            )
          }
        </QueryContent>
      )}
    </Section>
  );
}
