import { useQuery } from "@tanstack/react-query";
import {
  academicYearsQueryFn,
  campusesQueryFn,
  feePlansQueryFn,
  gradesQueryFn,
  visitSlotsQueryFn,
} from "@/lib/api";
import type { JourneyStep } from "@/lib/types";
import { FEE_KINDS, LINKS, SOURCES, type SchoolChoices } from "./definition";

// Loads only what this step's linked fields offer.
export function useSchoolChoices(step: JourneyStep): SchoolChoices {
  const sources = SOURCES.filter((source) => LINKS[source].stepId === step.id);
  const hasFee = sources.some((source) => FEE_KINDS[source]);
  const hasSlots = sources.includes("visit_slot");
  const hasGrades = hasFee || sources.includes("grade");

  const { data: campuses } = useQuery({
    queryKey: ["campuses"],
    queryFn: campusesQueryFn,
    enabled: sources.length > 0,
  });
  const { data: years } = useQuery({
    queryKey: ["academic-years", {}],
    queryFn: () => academicYearsQueryFn({}),
    enabled: hasGrades,
  });
  const { data: grades } = useQuery({
    queryKey: ["grades", {}],
    queryFn: () => gradesQueryFn({}),
    enabled: hasGrades,
  });
  const { data: slots } = useQuery({
    queryKey: ["visit-slots", {}],
    queryFn: () => visitSlotsQueryFn({}),
    enabled: hasSlots,
  });
  const { data: plans } = useQuery({
    queryKey: ["fee-plans", {}],
    queryFn: () => feePlansQueryFn({}),
    enabled: hasFee,
  });

  return { campuses, years, grades, slots, plans };
}
