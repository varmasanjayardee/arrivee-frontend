import { Trash2 } from "lucide-react";
import CheckboxField from "@/app/(main)/_components/CheckboxField";
import FormField from "@/app/(main)/_components/FormField";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FeeItemType, FeeOptionsType } from "@/lib/types";
import { formatRupees, getYearlyAmount } from "./fees";

export default function FeeItemFields({
  item,
  index,
  kind,
  termsPerYear,
  options,
  errors,
  onChange,
  onRemove,
}: {
  item: FeeItemType;
  index: number;
  kind: string;
  termsPerYear: number;
  options: FeeOptionsType;
  errors: Record<string, string>;
  onChange: (changes: Partial<FeeItemType>) => void;
  onRemove?: () => void;
}) {
  const id = (field: keyof FeeItemType) => `items.${index}.${field}`;
  // The backend takes fees that belong to one kind of plan once, and never as optional.
  const isFixedFee = (feeType: string) =>
    options.fee_types.some(
      ({ value, only_in }) => value === feeType && only_in,
    );
  const isFixed = isFixedFee(item.fee_type);
  const feeTypes = options.fee_types.filter(
    ({ only_in }) => !only_in || only_in === kind,
  );

  function handleTypeChange(fee_type: string) {
    onChange(
      isFixedFee(fee_type)
        ? { fee_type, frequency: "one_time", is_optional: false }
        : { fee_type },
    );
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border p-3">
      <div className="flex items-center justify-between">
        <p className="font-semibold">Line {index + 1}</p>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove line ${index + 1}`}
            onClick={onRemove}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      <FormField id={id("fee_type")} label="Fee" error={errors[id("fee_type")]}>
        <OptionSelect
          key={kind}
          id={id("fee_type")}
          defaultValue={item.fee_type}
          defaultLabel="Choose a fee"
          options={feeTypes}
          isInvalid={!!errors[id("fee_type")]}
          onChange={handleTypeChange}
        />
      </FormField>
      <FormField
        id={id("label")}
        label="Shown to families as (optional)"
        error={errors[id("label")]}
      >
        <Input
          id={id("label")}
          placeholder={
            feeTypes.find(({ value }) => value === item.fee_type)?.label
          }
          value={item.label}
          aria-invalid={!!errors[id("label")]}
          aria-describedby={`${id("label")}-error`}
          onChange={(event) => onChange({ label: event.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id={id("amount")}
          label="Amount in rupees"
          error={errors[id("amount")]}
        >
          <Input
            id={id("amount")}
            inputMode="decimal"
            placeholder="25000"
            value={item.amount}
            aria-invalid={!!errors[id("amount")]}
            aria-describedby={`${id("amount")}-error`}
            onChange={(event) => onChange({ amount: event.target.value })}
          />
        </FormField>
        <FormField id={id("frequency")} label="How often">
          <OptionSelect
            key={String(isFixed)}
            id={id("frequency")}
            defaultValue={item.frequency}
            options={
              isFixed
                ? options.frequencies.filter(
                    ({ value }) => value === "one_time",
                  )
                : options.frequencies
            }
            onChange={(frequency) => onChange({ frequency })}
          />
        </FormField>
      </div>
      <div className="flex flex-wrap items-center gap-x-4">
        <CheckboxField
          label="Optional"
          checked={item.is_optional}
          disabled={isFixed}
          onChange={(event) => onChange({ is_optional: event.target.checked })}
        />
        <CheckboxField
          label="Refundable"
          checked={item.is_refundable}
          onChange={(event) =>
            onChange({ is_refundable: event.target.checked })
          }
        />
        {(item.frequency === "monthly" || item.frequency === "term") && (
          <p className="ml-auto text-muted-foreground">
            {formatRupees(getYearlyAmount(item, termsPerYear))} a year
          </p>
        )}
      </div>
    </li>
  );
}
