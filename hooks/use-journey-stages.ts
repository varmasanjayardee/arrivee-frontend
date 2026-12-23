import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { journeyStagesQueryFn } from "@/lib/api";
import { useCampus } from "./use-campus";

export function useJourneyStages() {
  const campus = useCampus();

  return useQuery({
    queryKey: ["admissions", "stages", campus],
    queryFn: () => journeyStagesQueryFn(campus),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}
