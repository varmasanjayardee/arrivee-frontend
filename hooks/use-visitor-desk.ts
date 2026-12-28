import { usePathname } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  deskInfoQueryFn,
  deskOptionsQueryFn,
  deskTodayQueryFn,
  deskVisitsQueryFn,
} from "@/lib/api";
import type { DeskArea, DeskVisitFilters } from "@/lib/types";

const MINUTE = 60 * 1000;

// The gate and reception share their screens, so each one works out its desk from the page it is on.
export function useDeskArea(): DeskArea {
  return usePathname().startsWith("/reception") ? "reception" : "gate";
}

export function useDeskInfo() {
  const area = useDeskArea();

  return useQuery({
    queryKey: ["desk", area, "info"],
    queryFn: () => deskInfoQueryFn(area),
    staleTime: 5 * MINUTE,
  });
}

export function useDeskOptions(enabled = true) {
  const area = useDeskArea();

  return useQuery({
    queryKey: ["desk", area, "options"],
    queryFn: () => deskOptionsQueryFn(area),
    enabled,
    staleTime: 5 * MINUTE,
  });
}

// These keys start with "admissions" so useAdmissionMutation refreshes them after a change.
export function useDeskToday() {
  const area = useDeskArea();

  return useQuery({
    queryKey: ["admissions", "desk", area, "today"],
    queryFn: () => deskTodayQueryFn(area),
    staleTime: MINUTE / 2,
    refetchInterval: MINUTE,
  });
}

// Without a filter these are today's visitors.
export function useDeskVisits(filters: DeskVisitFilters = {}) {
  const area = useDeskArea();

  return useQuery({
    queryKey: ["admissions", "desk", area, "visits", filters],
    queryFn: () => deskVisitsQueryFn(area, filters),
    placeholderData: keepPreviousData,
    staleTime: MINUTE / 2,
    refetchInterval: MINUTE,
  });
}

export const usePendingVisits = () =>
  useDeskVisits({ when: "all", status: "pending" });

// Any day, so someone who never checked out yesterday still shows.
export const useOnCampusVisits = () =>
  useDeskVisits({ when: "all", status: "checked_in" });
