"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { FileSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/auth-provider";
import { familyQueryFn } from "@/lib/api";
import { formatDate, joinText } from "../../../../_components/format";
import { getFamilyName } from "../../../../leads/_components/options";
import { formatRupees } from "../../../../setup/fees/_components/fees";
import PaymentStatus from "../../_components/PaymentStatus";
import SectionAnswers from "../../_components/SectionAnswers";
import {
  getProgress,
  getSections,
  getSteps,
  getStepSummary,
} from "../../_components/steps";

export default function FamilyPrint() {
  const familyId = Number(useParams<{ id: string }>().id);
  const { data: auth } = useAuthContext();
  const query = useQuery({
    queryKey: ["admissions", "family", familyId],
    queryFn: () => familyQueryFn(familyId),
  });

  useEffect(() => {
    if (!query.isSuccess) return;
    const timer = setTimeout(() => window.print(), 300);
    return () => clearTimeout(timer);
  }, [query.isSuccess]);

  return (
    <QueryContent query={query} skeleton={<FileSkeleton />}>
      {({ family, lead, applications }) => (
        <article className="mx-auto flex max-w-3xl flex-col gap-8 text-sm">
          <Button
            className="ml-auto print:hidden"
            onClick={() => window.print()}
          >
            <Printer />
            Print or save as PDF
          </Button>
          <header className="border-b pb-4">
            <p className="text-xs text-muted-foreground">
              {joinText(auth?.school?.name, "Family file")}
            </p>
            <h1 className="text-2xl font-semibold">
              {getFamilyName({ ...family, lead, children: [] })}
            </h1>
            <p className="text-muted-foreground">
              {joinText(
                family.email,
                family.phone,
                family.campus_name || "Campus not chosen",
                `Lead since ${formatDate(family.created_at)}`,
              )}
            </p>
          </header>
          {applications.length === 0 && <p>No child added yet.</p>}
          {applications.map((application, index) => (
            <section
              key={application.id}
              className={`flex flex-col gap-4 ${index > 0 ? "break-before-page" : ""}`}
            >
              <div>
                <h2 className="text-xl font-semibold">
                  {application.child_name || "Child not named yet"}
                </h2>
                <p className="text-muted-foreground">
                  {joinText(
                    application.reference,
                    application.status_label,
                    application.grade_name,
                    application.academic_year_name,
                    application.campus_name,
                  )}
                </p>
              </div>
              {getSteps(application).map((step) => (
                <div key={step.id} className="rounded-xl border p-4">
                  <h3 className="text-base font-semibold">{step.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {getStepSummary(application, step)}
                  </p>
                  {getSections(step).map((section) => (
                    <div key={section.id} className="mt-4 break-inside-avoid">
                      <h4 className="mb-2 font-semibold">{section.title}</h4>
                      <SectionAnswers
                        application={application}
                        section={section}
                        answers={
                          getProgress(application, step.id)?.answers ?? {}
                        }
                      />
                    </div>
                  ))}
                </div>
              ))}
              {application.payments.length > 0 && (
                <div className="break-inside-avoid rounded-xl border p-4">
                  <h3 className="mb-2 text-base font-semibold">Payments</h3>
                  <ul className="flex flex-col gap-2">
                    {application.payments.map((payment) => (
                      <li key={payment.id} className="flex gap-2">
                        {joinText(
                          payment.kind_label,
                          formatRupees(Number(payment.amount)),
                          formatDate(payment.paid_at ?? payment.created_at),
                        )}
                        <PaymentStatus status={payment.status} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          ))}
        </article>
      )}
    </QueryContent>
  );
}
