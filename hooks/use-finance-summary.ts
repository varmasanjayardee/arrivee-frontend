import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { financeSummaryQueryFn } from "@/lib/api";
import type { FeePaymentFilters } from "@/lib/types";

// The key starts with "admissions" so useAdmissionMutation refreshes it after a payment.
export function useFinanceSummary(filters: FeePaymentFilters = {}) {
  return useQuery({
    queryKey: ["admissions", "finance", "summary", filters],
    queryFn: () => financeSummaryQueryFn(filters),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}
