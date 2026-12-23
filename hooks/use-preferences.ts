import { useQuery } from "@tanstack/react-query";
import { preferencesQueryFn } from "@/lib/api";

export function usePreferences() {
  return useQuery({
    queryKey: ["preferences"],
    queryFn: preferencesQueryFn,
    staleTime: Infinity,
  });
}
