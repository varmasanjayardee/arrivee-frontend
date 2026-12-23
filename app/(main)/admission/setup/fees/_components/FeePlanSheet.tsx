import FormLoader from "@/app/(main)/_components/FormLoader";
import FormSheet from "@/app/(main)/_components/FormSheet";
import type { FeePlanType } from "@/lib/types";
import FeePlanForm from "./FeePlanForm";
import { useFeeOptions } from "./use-fee-options";

export function getPlanName(plan: FeePlanType) {
  return `${plan.kind_label}, ${plan.campus_name} ${plan.academic_year_name}`;
}

function FeePlanFormLoader({
  plan,
  onSaved,
}: {
  plan?: FeePlanType;
  onSaved: () => void;
}) {
  return (
    <FormLoader query={useFeeOptions()}>
      {(options) => (
        <FeePlanForm plan={plan} options={options} onSaved={onSaved} />
      )}
    </FormLoader>
  );
}

export default function FeePlanSheet({ plan }: { plan?: FeePlanType }) {
  return (
    <FormSheet
      label="fee plan"
      editName={plan && getPlanName(plan)}
      description="What families pay at one campus, for one academic year."
    >
      {(close) => <FeePlanFormLoader plan={plan} onSaved={close} />}
    </FormSheet>
  );
}
