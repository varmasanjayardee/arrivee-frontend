import { useQuery } from "@tanstack/react-query";
import { useAuthContext } from "@/context/auth-provider";
import { campusesQueryFn } from "@/lib/api";
import { PLACEHOLDERS } from "./message";

// Sample details for a preview, with the school's own name and campus.
export function useSampleValues() {
  const { data: auth } = useAuthContext();
  const { data: campuses } = useQuery({
    queryKey: ["campuses"],
    queryFn: campusesQueryFn,
    staleTime: 5 * 60 * 1000,
  });

  return {
    ...PLACEHOLDERS,
    school: auth?.school?.name ?? PLACEHOLDERS.school,
    campus: campuses?.[0]?.name ?? PLACEHOLDERS.campus,
  };
}
