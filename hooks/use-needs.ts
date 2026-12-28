import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { needsQueryFn } from "@/lib/api";
import type { NeedGroupType, NeedsType } from "@/lib/types";
import { useCampus } from "./use-campus";

export const countItems = (groups: NeedGroupType[]) =>
  groups.reduce((total, { items }) => total + items.length, 0);

// What the team itself has to do: the side menu's number.
export const countNeeds = ({ school, calls }: NeedsType) =>
  countItems(school) + calls.length;

export function useNeeds(isEveryone = false) {
  const campus = useCampus();

  return useQuery({
    queryKey: ["admissions", "needs", campus, isEveryone],
    queryFn: () => needsQueryFn(campus, isEveryone),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}
