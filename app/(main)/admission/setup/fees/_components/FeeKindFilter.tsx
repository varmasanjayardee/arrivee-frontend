import { useState } from "react";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useFeeOptions } from "./use-fee-options";

const ALL_FEES = "All fees";

export default function FeeKindFilter({
  onChange,
}: {
  onChange: (kind: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useFeeOptions(isOpen);

  return (
    <OptionSelect
      id="kind-filter"
      ariaLabel="Filter by fee"
      className="w-44"
      defaultLabel={ALL_FEES}
      options={data && [{ value: "", label: ALL_FEES }, ...data.fee_plan_kinds]}
      emptyMessage={error?.message}
      onChange={onChange}
      onOpenChange={setIsOpen}
    />
  );
}
