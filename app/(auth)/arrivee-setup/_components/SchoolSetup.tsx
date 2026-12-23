import { useState } from "react";
import CampusesForm, { type CampusRow } from "./CampusesForm";
import SchoolForm, { type SchoolValues } from "./SchoolForm";

export default function SchoolSetup({ setupToken }: { setupToken: string }) {
  const [step, setStep] = useState<"school" | "campuses">("school");
  const [school, setSchool] = useState<SchoolValues>();
  const [campuses, setCampuses] = useState<CampusRow[]>([
    { id: 1, name: "", area: "" },
  ]);

  if (!school || step === "school") {
    return (
      <SchoolForm
        defaultValues={school}
        onNext={(values) => {
          setSchool(values);
          setStep("campuses");
        }}
      />
    );
  }
  return (
    <CampusesForm
      setupToken={setupToken}
      school={school}
      campuses={campuses}
      onChange={setCampuses}
      onBack={() => setStep("school")}
    />
  );
}
