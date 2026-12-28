import FormField from "@/app/(main)/_components/FormField";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import type { DeskOptionsType } from "@/lib/types";

export default function HostSelect({
  id = "host",
  label = "Meeting with",
  emptyLabel = "No one in particular",
  hosts,
  defaultValue,
  onChange,
}: {
  id?: string;
  label?: string;
  emptyLabel?: string;
  hosts: DeskOptionsType["hosts"];
  defaultValue?: number | null;
  onChange?: (value: string) => void;
}) {
  return (
    <FormField id={id} label={label}>
      <OptionSelect
        id={id}
        name={id}
        defaultValue={defaultValue ? String(defaultValue) : ""}
        options={[
          { value: "", label: emptyLabel },
          ...hosts.map((host) => ({
            value: String(host.id),
            label: host.name,
          })),
        ]}
        onChange={onChange}
      />
    </FormField>
  );
}
