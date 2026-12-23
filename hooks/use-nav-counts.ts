import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { navCountsQueryFn } from "@/lib/api";
import { useCampus } from "./use-campus";

export function useNavCounts() {
  const campus = useCampus();

  return useQuery({
    queryKey: ["admissions", "counts", campus],
    queryFn: () => navCountsQueryFn(campus),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}
