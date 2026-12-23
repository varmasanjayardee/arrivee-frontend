import { useQuery } from "@tanstack/react-query";
import { leadOptionsQueryFn } from "@/lib/api";

export function useLeadOptions() {
  return useQuery({
    queryKey: ["admissions", "lead-options"],
    queryFn: leadOptionsQueryFn,
    staleTime: 5 * 60 * 1000,
  });
}
