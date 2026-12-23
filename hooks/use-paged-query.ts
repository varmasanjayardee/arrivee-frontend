import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { Paged } from "@/lib/types";

export function usePagedQuery<TPage extends Paged<unknown>>(
  queryKey: unknown[],
  queryFn: (page: number) => Promise<TPage>,
) {
  const [pageIndex, setPageIndex] = useState(0);
  const listKey = JSON.stringify(queryKey);
  const [lastListKey, setLastListKey] = useState(listKey);
  const query = useQuery({
    queryKey: [...queryKey, pageIndex],
    queryFn: () => queryFn(pageIndex + 1),
    placeholderData: keepPreviousData,
    retry: pageIndex > 0 ? false : 3,
  });

  // A page past the first can disappear when its rows are deleted.
  if (listKey !== lastListKey || (query.error && pageIndex > 0)) {
    setLastListKey(listKey);
    setPageIndex(0);
  }

  return {
    query,
    pages: {
      pageIndex,
      count: query.data?.count ?? 0,
      onChange: setPageIndex,
    },
  };
}
