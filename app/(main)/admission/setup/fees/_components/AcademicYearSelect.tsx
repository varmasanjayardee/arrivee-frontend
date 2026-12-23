import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { academicYearsQueryFn } from "@/lib/api";

export default function AcademicYearSelect({
  campusId,
  defaultValue,
  defaultLabel,
  isInvalid,
  isActiveOnly = false,
}: {
  campusId: string;
  defaultValue?: string;
  defaultLabel: string;
  isInvalid: boolean;
  isActiveOnly?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useQuery({
    queryKey: ["academic-years", { campus: campusId }],
    queryFn: () => academicYearsQueryFn({ campus: campusId }),
    enabled: isOpen && !!campusId,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <OptionSelect
      id="academic_year"
      name="academic_year"
      defaultValue={defaultValue}
      defaultLabel={defaultLabel}
      options={data
        ?.filter((year) => year.is_active || !isActiveOnly)
        .map((year) => ({ value: String(year.id), label: year.name }))}
      emptyMessage={
        campusId
          ? (error?.message ??
            (data ? "This campus has no academic years." : "Loading..."))
          : "Choose a campus first."
      }
      isInvalid={isInvalid}
      onOpenChange={setIsOpen}
    />
  );
}
