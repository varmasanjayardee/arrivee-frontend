"use client";

import { useState } from "react";
import { useIsMutating, useQuery } from "@tanstack/react-query";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { Skeleton } from "@/components/ui/skeleton";
import type { JourneyDefinition, JourneyType } from "@/lib/types";
import Builder from "./Builder";
import { linkFields } from "./definition";
import { createJourneyStore, JourneyContext } from "./journey-store";
import { SAVE_KEY } from "./use-auto-save";
import { useTemplates } from "./use-templates";

function JourneySkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-6">
      <Skeleton className="h-10 rounded-full" />
      <div className="grid gap-6 md:grid-cols-[17rem_minmax(0,1fr)]">
        <Skeleton className="hidden h-96 rounded-xl md:block" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function JourneyBuilder({
  saved,
}: {
  saved: JourneyType & { draft: JourneyDefinition };
}) {
  const { schoolName } = useTemplates();
  const [store] = useState(() =>
    createJourneyStore({
      ...linkFields(saved.draft),
      name: saved.name || `${schoolName} admissions`,
      template: saved.template || "standard",
    }),
  );

  return (
    <JourneyContext value={store}>
      <Builder saved={saved} />
    </JourneyContext>
  );
}

export default function Journey() {
  const { loadJourney } = useTemplates();
  const isSaving = useIsMutating({ mutationKey: SAVE_KEY }) > 0;
  // Every visit loads the draft again, after any save the last visit left running.
  const query = useQuery({
    queryKey: ["journey"],
    queryFn: loadJourney,
    enabled: !isSaving,
    staleTime: Infinity,
    gcTime: 0,
  });

  return (
    <QueryContent query={query} skeleton={<JourneySkeleton />}>
      {(saved) => <JourneyBuilder saved={saved} />}
    </QueryContent>
  );
}
