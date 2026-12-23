import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { gatesQueryFn } from "@/lib/api";

export default function GateSelect({
  campusId,
  defaultValue,
  defaultLabel,
  isInvalid,
}: {
  campusId: string;
  defaultValue?: string;
  defaultLabel: string;
  isInvalid: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useQuery({
    queryKey: ["gates"],
    queryFn: gatesQueryFn,
    enabled: isOpen && !!campusId,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <OptionSelect
      id="gate"
      name="gate"
      defaultValue={defaultValue}
      defaultLabel={defaultLabel}
      options={data
        ?.filter((gate) => String(gate.campus) === campusId)
        .map((gate) => ({ value: String(gate.id), label: gate.name }))}
      emptyMessage={
        campusId
          ? (error?.message ??
            (data ? "This campus has no gates." : "Loading..."))
          : "Choose a campus first."
      }
      isInvalid={isInvalid}
      onOpenChange={setIsOpen}
    />
  );
}
