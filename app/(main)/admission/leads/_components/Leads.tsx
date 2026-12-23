"use client";

import { useCampus } from "@/hooks/use-campus";
import LeadList from "./LeadList";

export default function Leads() {
  const campus = useCampus();

  return <LeadList key={campus} campus={campus} />;
}
