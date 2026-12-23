import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { campusesQueryFn } from "@/lib/api";
import OptionSelect from "./OptionSelect";

export default function CampusSelect({
  id,
  name,
  defaultValue,
  defaultLabel,
  allowAll = false,
  isInvalid,
  onChange,
}: {
  id: string;
  name?: string;
  defaultValue?: string;
  defaultLabel: string;
  allowAll?: boolean;
  isInvalid?: boolean;
  onChange?: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useQuery({
    queryKey: ["campuses"],
    queryFn: campusesQueryFn,
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });
  const campuses = data?.map((campus) => ({
    value: String(campus.id),
    label: campus.name,
  }));

  return (
    <OptionSelect
      id={id}
      name={name}
      ariaLabel={allowAll ? "Filter by campus" : undefined}
      className={allowAll ? "w-44" : undefined}
      defaultValue={defaultValue}
      defaultLabel={defaultLabel}
      options={
        campuses && allowAll
          ? [{ value: "", label: defaultLabel }, ...campuses]
          : campuses
      }
      emptyMessage={
        error?.message ?? (data ? "Add a campus first." : "Loading...")
      }
      isInvalid={isInvalid}
      onChange={onChange}
      onOpenChange={setIsOpen}
    />
  );
}
