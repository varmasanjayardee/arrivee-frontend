"use client";

import { useState } from "react";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useAuthContext } from "@/context/auth-provider";
import { countItems, useNeeds } from "@/hooks/use-needs";
import ApplicationDrawer from "../../applications/_components/ApplicationDrawer";
import { columns } from "../../leads/_components/columns";
import NeedGroup from "./NeedGroup";

const TABS = {
  school: { label: "To do", empty: "Nothing is waiting on you." },
  calls: { label: "Calls due", empty: "No calls are due today." },
  family: {
    label: "Waiting on families",
    empty: "No family has anything left to do.",
  },
};

type Tab = keyof typeof TABS;

export default function NeedsYou() {
  const { data: auth } = useAuthContext();
  const [tab, setTab] = useState<Tab>("school");
  const [who, setWho] = useState("me");
  const query = useNeeds(who === "all");

  return (
    <>
      <ListPage
        skeleton={<CardsSkeleton />}
        title="Needs you"
        description="Everything waiting on you, the longest wait first."
        action={
          auth?.user.desk === "counsellor" && (
            <SegmentedControl
              label="Whose"
              value={who}
              onChange={setWho}
              options={[
                { value: "me", label: "Mine" },
                { value: "all", label: "Everyone's" },
              ]}
            />
          )
        }
        query={query}
      >
        {(needs) => {
          const counts = {
            school: countItems(needs.school),
            calls: needs.calls.length,
            family: countItems(needs.family),
          };
          return (
            <div className="flex flex-col gap-4">
              <SegmentedControl
                label="Show"
                value={tab}
                onChange={(value) => setTab(value as Tab)}
                options={Object.entries(TABS).map(([value, { label }]) => ({
                  value,
                  label,
                  count: counts[value as Tab],
                }))}
              />
              {counts[tab] === 0 ? (
                <p className="rounded-xl border bg-card py-12 text-center text-sm text-muted-foreground">
                  {TABS[tab].empty}
                </p>
              ) : tab === "calls" ? (
                <DataTable
                  data={needs.calls}
                  columns={columns}
                  searchLabel="Search parent, phone or email"
                />
              ) : (
                <div className="grid items-start gap-4 xl:grid-cols-2">
                  {needs[tab].map((group) => (
                    <NeedGroup
                      key={group.key}
                      group={group}
                      canEmail={tab === "family"}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        }}
      </ListPage>
      <ApplicationDrawer />
    </>
  );
}
