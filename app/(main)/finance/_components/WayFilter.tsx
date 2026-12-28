import { useState } from "react";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useFeeOptions } from "../../admission/setup/fees/_components/use-fee-options";

const ALL_WAYS = "Any way to pay";

export default function WayFilter({
  onChange,
}: {
  onChange: (gateway: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, error } = useFeeOptions(isOpen);

  return (
    <OptionSelect
      id="way-filter"
      ariaLabel="Filter by way to pay"
      className="w-fit"
      defaultLabel={ALL_WAYS}
      options={data && [{ value: "", label: ALL_WAYS }, ...data.payment_ways]}
      emptyMessage={error?.message}
      onChange={onChange}
      onOpenChange={setIsOpen}
    />
  );
}
