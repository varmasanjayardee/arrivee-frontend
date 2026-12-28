"use client";

import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { useCampus } from "@/hooks/use-campus";
import { applicationsQueryFn } from "@/lib/api";
import StatCard from "../../_components/StatCard";
import JoiningStage from "./JoiningStage";

const STAGE_SIZE = 50;

const STAGES = [
  {
    status: "offered",
    label: "Offers waiting",
    note: "Family to accept",
    title: "Offer made",
    description: "Waiting for the family to accept.",
    emptyMessage: "No offer waiting",
  },
  {
    status: "accepted",
    label: "Accepted",
    note: "Getting ready to join",
    title: "Accepted, getting ready",
    description: "Admission fee, documents and the joining date.",
    emptyMessage: "Nobody accepted yet",
  },
  {
    status: "joined",
    label: "Joined",
    note: "Ready for the first day",
    title: "Joined",
    description: "Families ready for the first day.",
    emptyMessage: "Nobody has joined yet",
  },
];

export default function Joining() {
  const campus = useCampus();
  const queries = useQueries({
    queries: STAGES.map(({ status }) => ({
      queryKey: ["admissions", "joining", status, campus],
      queryFn: () =>
        applicationsQueryFn(
          { status, campus: campus || undefined },
          1,
          STAGE_SIZE,
        ),
      placeholderData: keepPreviousData,
    })),
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Joining
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          From an offer to the first day: who still has to accept, who is
          getting ready, and who has joined.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {STAGES.map(({ status, label, note }, index) => (
          <StatCard
            key={status}
            label={label}
            value={queries[index].data?.count}
            description={note}
          />
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {STAGES.map(({ status, title, description, emptyMessage }, index) => (
          <JoiningStage
            key={status}
            title={title}
            description={description}
            emptyMessage={emptyMessage}
            query={queries[index]}
          />
        ))}
      </div>
    </div>
  );
}
