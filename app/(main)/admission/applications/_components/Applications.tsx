"use client";

import { useSearchParams } from "next/navigation";
import { useCampus } from "@/hooks/use-campus";
import ApplicationList from "./ApplicationList";

export default function Applications() {
  const campus = useCampus();
  const step = useSearchParams().get("step") ?? "";

  return (
    <ApplicationList
      key={`${campus}-${step}`}
      campus={campus}
      initialStep={step}
    />
  );
}
