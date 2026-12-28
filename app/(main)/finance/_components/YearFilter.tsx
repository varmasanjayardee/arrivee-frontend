import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { academicYearsQueryFn } from "@/lib/api";

const ALL_YEARS = "All years";

export default function YearFilter({
  onChange,
}: {
  onChange: (yearId: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useQuery({
    queryKey: ["academic-years", {}],
    queryFn: () => academicYearsQueryFn({}),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <OptionSelect
      id="year-filter"
      ariaLabel="Filter by academic year"
      className="w-fit"
      defaultLabel={ALL_YEARS}
      options={
        data && [
          { value: "", label: ALL_YEARS },
          ...data.map(({ id, name }) => ({ value: String(id), label: name })),
        ]
      }
      emptyMessage={error?.message}
      onChange={onChange}
      onOpenChange={setIsOpen}
    />
  );
}
