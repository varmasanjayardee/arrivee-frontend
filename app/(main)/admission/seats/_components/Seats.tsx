"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import CopyButton from "@/app/(main)/_components/CopyButton";
import ListPage from "@/app/(main)/_components/ListPage";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { Button } from "@/components/ui/button";
import { useCampus } from "@/hooks/use-campus";
import { academicYearsQueryFn, seatsQueryFn } from "@/lib/api";
import { joinText } from "../../_components/format";
import FigureGuide from "./FigureGuide";
import SeatDrawer from "./SeatDrawer";
import SeatOverview from "./SeatOverview";
import { getFirstClass, getSummaryText, getTitle } from "./figures";

export default function Seats() {
  const campus = useCampus();
  const [pickedYear, setPickedYear] = useState("");
  const [drawer, setDrawer] = useState({
    grade: 0,
    isAdding: false,
    isOpen: false,
  });
  const yearsQuery = useQuery({
    queryKey: ["academic-years", {}],
    queryFn: () => academicYearsQueryFn({}),
    staleTime: 5 * 60 * 1000,
  });
  const years = [
    ...new Set(
      yearsQuery.data?.filter((year) => year.is_active).map(({ name }) => name),
    ),
  ]
    .sort()
    .reverse();
  const year = pickedYear || years[0] || "";
  const filters = { year, campus: campus || undefined };
  const seatsQuery = useQuery({
    queryKey: ["admissions", "seats", filters],
    queryFn: () => seatsQueryFn(filters),
    enabled: !!year,
    placeholderData: keepPreviousData,
  });
  const rows = seatsQuery.data ?? [];

  if (yearsQuery.error || (yearsQuery.data && !year)) {
    return (
      <ListPage title="Seats" query={yearsQuery}>
        {() => (
          <p className="rounded-xl border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
            No academic year yet. Seats are set for a year, so your
            school&apos;s admin adds one first.
          </p>
        )}
      </ListPage>
    );
  }

  return (
    <ListPage
      title="Seats"
      description={joinText(getTitle(rows), year)}
      query={seatsQuery}
      action={
        <div className="flex flex-wrap items-center gap-2">
          {years.length > 1 && (
            <SegmentedControl
              label="Academic year"
              value={year}
              onChange={setPickedYear}
              options={years.map((name) => ({ value: name, label: name }))}
            />
          )}
          {rows.length > 0 && (
            <>
              <Button
                onClick={() =>
                  setDrawer({
                    grade: getFirstClass(rows).grade,
                    isAdding: true,
                    isOpen: true,
                  })
                }
              >
                <Plus />
                Add seats
              </Button>
              <CopyButton
                label="Copy summary"
                text={getSummaryText(`Seats, ${year}`, rows)}
              />
            </>
          )}
          <FigureGuide />
        </div>
      }
    >
      {(data) => (
        <>
          <SeatOverview
            rows={data}
            year={year}
            onOpen={(grade) =>
              setDrawer({ grade, isAdding: false, isOpen: true })
            }
          />
          <SeatDrawer
            {...drawer}
            rows={data}
            year={year}
            onPick={(grade) => setDrawer({ ...drawer, grade })}
            onClose={() => setDrawer({ ...drawer, isOpen: false })}
          />
        </>
      )}
    </ListPage>
  );
}
