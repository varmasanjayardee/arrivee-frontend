import { useState } from "react";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import type { ApplicationDetailType, FamilyType } from "@/lib/types";
import Section from "../../../_components/Section";
import Activity from "./Activity";
import Documents from "./Documents";
import FamilyEmails from "./FamilyEmails";
import FormAnswers from "./FormAnswers";
import Journey from "./Journey";
import Notes from "./Notes";
import PaymentHistory from "./PaymentHistory";
import Visits from "./Visits";
import { getSteps } from "./steps";

export default function ChildFile({
  application,
  file,
}: {
  application: ApplicationDetailType;
  file: FamilyType;
}) {
  const [tab, setTab] = useState("overview");
  const { documents, visits } = application;
  const toCheck = documents.filter(({ status }) => status === "submitted");
  const documentSteps = getSteps(application).filter(({ id }) =>
    documents.some(({ step_id }) => step_id === id),
  );

  return (
    <>
      {application.remark && (
        <Section title="Remark" description="Only staff see it.">
          <p className="text-sm font-semibold wrap-anywhere">
            {application.remark}
          </p>
          <p className="break-words whitespace-pre-wrap empty:hidden">
            {application.remark_message}
          </p>
        </Section>
      )}
      <Journey application={application} />
      <SegmentedControl
        label="Details"
        value={tab}
        onChange={setTab}
        options={[
          { value: "overview", label: "Overview" },
          { value: "visit", label: "Visit" },
          { value: "payments", label: "Payments" },
          {
            value: "documents",
            label: "Documents",
            count: toCheck.length || undefined,
          },
          { value: "notes", label: "Notes" },
          { value: "emails", label: "Messages" },
          { value: "activity", label: "Audit" },
        ]}
      />
      {tab === "overview" && <FormAnswers application={application} />}
      {tab === "visit" && (
        <Section
          title="Campus visit"
          description={
            visits.length
              ? undefined
              : "No visit booked. The family books one on their visit step."
          }
        >
          <Visits visits={visits} />
        </Section>
      )}
      {tab === "payments" && <PaymentHistory application={application} />}
      {tab === "documents" && (
        <>
          {documentSteps.length === 0 && (
            <Section
              title="Documents"
              description="No documents yet. Files the family uploads on any step show here."
            >
              {null}
            </Section>
          )}
          {documentSteps.map(({ id, title }) => (
            <Section key={id} title={title}>
              <Documents application={application} stepId={id} />
            </Section>
          ))}
        </>
      )}
      {tab === "notes" && <Notes file={file} childId={application.id} />}
      {tab === "emails" && (
        <FamilyEmails familyId={file.family.id} childId={application.id} />
      )}
      {tab === "activity" && <Activity file={file} childId={application.id} />}
    </>
  );
}
