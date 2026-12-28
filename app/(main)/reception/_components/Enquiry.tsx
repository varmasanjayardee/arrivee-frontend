"use client";

import { useRouter } from "next/navigation";
import PageHeader from "@/app/(main)/_components/PageHeader";
import EnquiryForm from "./EnquiryForm";

export default function Enquiry() {
  const router = useRouter();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader
        title="Admission enquiry"
        description="A family asking about admission. Their details go to the admissions team as a walk-in lead."
      />
      <div className="rounded-xl border bg-card p-2 pt-6">
        <EnquiryForm onDone={() => router.push("/reception")} />
      </div>
    </div>
  );
}
