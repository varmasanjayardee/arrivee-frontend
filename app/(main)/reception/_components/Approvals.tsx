"use client";

import PageHeader from "@/app/(main)/_components/PageHeader";
import { usePendingVisits } from "@/hooks/use-visitor-desk";
import VisitBoard from "../../gate/_components/VisitBoard";
import { formatVisits } from "../../gate/_components/visit";

export default function Approvals() {
  const query = usePendingVisits();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Approvals"
        description="Walk-ins the gate added. Check with the host, then approve them or turn them away."
      />
      <VisitBoard
        title="Waiting for approval"
        description={query.data && formatVisits(query.data.length)}
        query={query}
        emptyMessage="Nobody is waiting for approval."
      />
    </div>
  );
}
