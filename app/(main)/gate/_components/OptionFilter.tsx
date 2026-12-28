import { useState } from "react";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useDeskOptions } from "@/hooks/use-visitor-desk";

export default function OptionFilter({
  name,
  label,
  allLabel,
  defaultValue = "",
  onChange,
}: {
  name: "statuses" | "all_purposes";
  label: string;
  allLabel: string;
  defaultValue?: string;
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useDeskOptions(isOpen || !!defaultValue);

  return (
    <OptionSelect
      id={`${name}-filter`}
      ariaLabel={label}
      className="w-fit"
      defaultValue={defaultValue}
      defaultLabel={allLabel}
      options={data && [{ value: "", label: allLabel }, ...data[name]]}
      emptyMessage={error?.message}
      onChange={onChange}
      onOpenChange={setIsOpen}
    />
  );
}
