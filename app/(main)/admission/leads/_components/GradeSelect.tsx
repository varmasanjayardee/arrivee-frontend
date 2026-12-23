import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { gradesQueryFn } from "@/lib/api";

export default function GradeSelect({ campusId }: { campusId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useQuery({
    queryKey: ["grades", { campus: campusId }],
    queryFn: () => gradesQueryFn({ campus: campusId }),
    enabled: isOpen && !!campusId,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <OptionSelect
      id="grade"
      name="grade"
      defaultLabel="Choose later"
      options={data
        ?.filter((grade) => grade.is_active)
        .map((grade) => ({ value: String(grade.id), label: grade.name }))}
      emptyMessage={
        campusId
          ? (error?.message ??
            (data ? "This campus has no grades." : "Loading..."))
          : "Choose a campus first."
      }
      onOpenChange={setIsOpen}
    />
  );
}
