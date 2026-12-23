"use client";

import { useSearchParams } from "next/navigation";
import ApplicationList from "./ApplicationList";

export default function Applications() {
  const params = useSearchParams();
  const stage = params.get("stage") ?? "";
  const step = params.get("step") ?? "";

  return (
    <ApplicationList
      key={`${stage}-${step}`}
      initialStage={stage}
      initialStep={step}
    />
  );
}
