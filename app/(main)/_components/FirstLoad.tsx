"use client";

import { useEffect, useState } from "react";
import { useIsFetching, type Query } from "@tanstack/react-query";
import { ArriveePageLoader } from "@/components/loader";

// A failed request stops holding the loader, so its error can show.
const isFirstFetch = ({ state }: Query) =>
  state.data === undefined && state.fetchFailureCount === 0;

// Covers the app after a reload until the first page has its data. Later pages show skeletons.
export default function FirstLoad() {
  const [isReady, setIsReady] = useState(false);
  const pending = useIsFetching({ predicate: isFirstFetch });

  useEffect(() => {
    if (pending > 0) return;
    // One request often starts the next, so wait for a short quiet moment.
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, [pending]);

  if (isReady) return null;
  return (
    <div className="relative z-100 print:hidden">
      <ArriveePageLoader />
    </div>
  );
}
