import { useQuery } from "@tanstack/react-query";
import FormLoader from "@/app/(main)/_components/FormLoader";
import FormSheet from "@/app/(main)/_components/FormSheet";
import { paymentQueryFn } from "@/lib/api";
import type { CampusType } from "@/lib/types";
import PaymentForm from "./PaymentForm";

function PaymentFormLoader({
  campusId,
  onSaved,
}: {
  campusId: number;
  onSaved: () => void;
}) {
  // Always read fresh, so nobody edits old bank details.
  const query = useQuery({
    queryKey: ["payment", campusId],
    queryFn: () => paymentQueryFn(campusId),
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  return (
    <FormLoader query={query}>
      {(payment) => (
        <PaymentForm campusId={campusId} payment={payment} onSaved={onSaved} />
      )}
    </FormLoader>
  );
}

export default function PaymentSheet({ campus }: { campus: CampusType }) {
  return (
    <FormSheet
      label="payments"
      editName={campus.name}
      description={`${campus.name}. Set up online payment, a bank account, or both.`}
    >
      {(close) => <PaymentFormLoader campusId={campus.id} onSaved={close} />}
    </FormSheet>
  );
}
