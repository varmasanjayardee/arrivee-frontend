"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import FormSheet from "@/app/(main)/_components/FormSheet";
import PageHeader from "@/app/(main)/_components/PageHeader";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { useCampus } from "@/hooks/use-campus";
import LeadForm from "./LeadForm";
import LeadList from "./LeadList";
import LeadUpload from "./LeadUpload";
import NextCall from "./NextCall";

export default function Leads() {
  const campus = useCampus();
  const [mode, setMode] = useState("next");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Leads"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              label="Show"
              value={mode}
              onChange={setMode}
              options={[
                { value: "next", label: "Next call" },
                { value: "all", label: "All leads" },
              ]}
            />
            <SheetButton
              title="Upload leads"
              description="Add many leads at once from an Excel file."
              variant="outline"
              label={
                <>
                  <Upload />
                  Upload leads
                </>
              }
            >
              {(close) => <LeadUpload onClose={close} />}
            </SheetButton>
            <FormSheet
              label="lead"
              description="A walk-in, a call or a message. You can add their child next."
            >
              {(close) => <LeadForm onSaved={close} />}
            </FormSheet>
          </div>
        }
      />
      {mode === "next" ? (
        <NextCall
          key={campus}
          campus={campus}
          onShowAll={() => setMode("all")}
        />
      ) : (
        <LeadList key={campus} campus={campus} />
      )}
    </div>
  );
}
