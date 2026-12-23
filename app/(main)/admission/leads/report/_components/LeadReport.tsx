"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import FormLoader from "@/app/(main)/_components/FormLoader";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useAuthContext } from "@/context/auth-provider";
import { useCampus } from "@/hooks/use-campus";
import { leadReportQueryFn, leadSettingsQueryFn } from "@/lib/api";
import ReportTable from "../../../_components/ReportTable";
import Section from "../../../_components/Section";
import CounsellorReport from "./CounsellorReport";
import PointsForm from "./PointsForm";
import { getShare } from "./share";

export default function LeadReport() {
  const campus = useCampus();
  const { data: auth } = useAuthContext();
  const isAdmin = auth?.user.desk === "admin";
  const query = useQuery({
    queryKey: ["admissions", "lead-report", campus],
    queryFn: () => leadReportQueryFn(campus),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
  const settingsQuery = useQuery({
    queryKey: ["admissions", "lead-settings"],
    queryFn: leadSettingsQueryFn,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <ListPage
      skeleton={<CardsSkeleton />}
      title="Lead report"
      description={
        isAdmin
          ? "Which sources bring families who join, how each counsellor is doing, and why leads are dropped."
          : "How your own leads are going."
      }
      query={query}
    >
      {({ sources, counsellors, reasons }) => (
        <div className="flex flex-col gap-4">
          <Section
            title="Sources"
            description={sources.length ? undefined : "No leads yet."}
          >
            {sources.length > 0 && (
              <ReportTable
                head={[
                  "Source",
                  "Leads",
                  "Interested",
                  "Joined",
                  "Dropped",
                  "Invalid",
                ]}
                rows={sources.map((source) => ({
                  key: source.source,
                  cells: [
                    source.label,
                    source.leads,
                    getShare(source, "interested"),
                    getShare(source, "joined"),
                    getShare(source, "dropped"),
                    source.invalid,
                  ],
                }))}
              />
            )}
          </Section>
          <CounsellorReport
            counsellors={counsellors}
            isAdmin={isAdmin}
            away={settingsQuery.data?.away}
          />
          <Section
            title="Why leads are dropped"
            description={
              reasons.length ? undefined : "No lead has been dropped."
            }
          >
            {reasons.length > 0 && (
              <ReportTable
                head={["Reason", "Type", "Leads"]}
                rows={reasons.map(({ type, reason, n }) => ({
                  key: `${type}-${reason}`,
                  cells: [reason, type, n],
                }))}
              />
            )}
          </Section>
          <Section
            title="Points"
            description="150 or more is Hot, 70 to 149 Warm, below 70 Cool. A total never goes below 0."
          >
            <FormLoader query={settingsQuery}>
              {({ rules }) => (
                <PointsForm
                  key={JSON.stringify(rules)}
                  rules={rules}
                  isAdmin={isAdmin}
                />
              )}
            </FormLoader>
          </Section>
        </div>
      )}
    </ListPage>
  );
}
