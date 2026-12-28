"use client";

import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useCampus, useCampusHref } from "@/hooks/use-campus";
import { analyticsQueryFn } from "@/lib/api";
import ReportTable from "../../_components/ReportTable";
import Section from "../../_components/Section";
import { getPercent } from "../../_components/format";
import { formatRupees } from "../../setup/fees/_components/fees";
import BarList from "./BarList";

export default function Analytics() {
  const campus = useCampus();
  const getHref = useCampusHref();
  const query = useQuery({
    queryKey: ["admissions", "analytics", campus],
    queryFn: () => analyticsQueryFn(campus),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });

  return (
    <ListPage
      skeleton={<CardsSkeleton />}
      title="Analytics"
      description="How far children have come, what they applied for, how families pay and how they found you."
      query={query}
    >
      {({ applications, enrolled, steps, fees, campuses, ...data }) => (
        <div className="flex flex-col gap-4">
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <BarList
              title="Progress"
              description={`Of ${applications} ${applications === 1 ? "child" : "children"}`}
              rows={[
                { label: "Applications", value: applications },
                ...steps.map(({ label, reached }) => ({
                  label: `${label} done`,
                  value: reached,
                })),
                { label: "Enrolled", value: enrolled },
              ].map((row) => ({
                ...row,
                share: getPercent(row.value, applications),
              }))}
            />
            <BarList
              title="Step today"
              description="Children on each step. Click one to see them."
              rows={steps.map(({ step, label, here }, index) => ({
                label: `${index + 1}. ${label}`,
                value: here,
                share: "",
                href: getHref("/admission/applications", { step }),
              }))}
            />
            <BarList title="Class" description="Children" rows={data.classes} />
            <BarList
              title="Programme"
              description="Children"
              rows={data.programmes}
            />
            <BarList
              title="Fee payments"
              description={`${formatRupees(Number(fees.amount))} received`}
              rows={[
                { label: "Approved", value: fees.approved },
                { label: "Receipt to check", value: fees.to_check },
                { label: "Not accepted", value: fees.not_accepted },
              ]}
            />
            <BarList
              title="Payment method"
              description="Approved payments"
              rows={fees.methods}
            />
            <BarList
              title="Source"
              description="What families say"
              rows={data.heard}
            />
            <BarList title="Channel" description="Leads" rows={data.sources} />
          </div>
          {campuses && campuses.length > 1 && (
            <Section title="Campuses">
              <ReportTable
                head={[
                  "Campus",
                  "Leads",
                  "Applications",
                  "Form sent",
                  "Fee paid",
                  "Visit booked",
                  "Enrolled",
                  "Dropped",
                ]}
                rows={campuses.map((row) => ({
                  key: String(row.campus_id),
                  cells: [
                    <Link
                      key="name"
                      href={`/admission/analytics?campus=${row.campus_id}`}
                      className="text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      {row.name}
                    </Link>,
                    row.leads,
                    row.applications,
                    row.submitted,
                    row.fee,
                    row.visit,
                    row.enrolled,
                    row.dropped,
                  ],
                }))}
              />
            </Section>
          )}
        </div>
      )}
    </ListPage>
  );
}
