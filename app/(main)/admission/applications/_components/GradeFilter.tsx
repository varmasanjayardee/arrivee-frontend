import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useCampus } from "@/hooks/use-campus";
import { gradesQueryFn } from "@/lib/api";
import { joinText } from "../../_components/format";

const ALL = "All classes";

export default function GradeFilter({
  onChange,
}: {
  onChange: (gradeId: string) => void;
}) {
  const campus = useCampus();
  const [isOpen, setIsOpen] = useState(false);
  const filters = { campus: campus || undefined };
  const { data, error } = useQuery({
    queryKey: ["grades", filters],
    queryFn: () => gradesQueryFn(filters),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <OptionSelect
      id="grade-filter"
      ariaLabel="Filter by class"
      className="w-fit"
      defaultLabel={ALL}
      options={
        data && [
          { value: "", label: ALL },
          ...data.map(({ id, name, campus_name }) => ({
            value: String(id),
            label: campus ? name : joinText(name, campus_name),
          })),
        ]
      }
      emptyMessage={error?.message}
      onChange={onChange}
      onOpenChange={setIsOpen}
    />
  );
}
