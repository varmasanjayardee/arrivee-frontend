import FormSheet from "@/app/(main)/_components/FormSheet";
import type { CampusType } from "@/lib/types";
import CampusForm from "./CampusForm";

export default function CampusSheet({ campus }: { campus?: CampusType }) {
  return (
    <FormSheet
      label="campus"
      editName={campus?.name}
      description="Families see these details when they plan a visit."
    >
      {(close) => <CampusForm campus={campus} onSaved={close} />}
    </FormSheet>
  );
}
