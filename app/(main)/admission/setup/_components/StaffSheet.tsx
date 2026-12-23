import FormSheet from "@/app/(main)/_components/FormSheet";
import type { StaffKind, StaffType } from "@/lib/types";
import StaffForm from "./StaffForm";
import { getStaffName, STAFF_TEXT } from "./staff";

export default function StaffSheet({
  kind,
  staff,
}: {
  kind: StaffKind;
  staff?: StaffType;
}) {
  const { label, description } = STAFF_TEXT[kind];

  return (
    <FormSheet
      label={label}
      editName={staff && getStaffName(staff)}
      description={
        staff
          ? description
          : `${description} They sign in with this email and the default staff password.`
      }
    >
      {(close) => <StaffForm kind={kind} staff={staff} onSaved={close} />}
    </FormSheet>
  );
}
