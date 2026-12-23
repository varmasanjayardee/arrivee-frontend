import { useQuery } from "@tanstack/react-query";
import { feeOptionsQueryFn } from "@/lib/api";

export function useFeeOptions(enabled = true) {
  return useQuery({
    queryKey: ["fee-options"],
    queryFn: feeOptionsQueryFn,
    enabled,
    staleTime: Infinity,
  });
}
