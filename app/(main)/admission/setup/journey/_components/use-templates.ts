import { useQueryClient } from "@tanstack/react-query";
import { useAuthContext } from "@/context/auth-provider";
import { campusesQueryFn, gradesQueryFn, journeyQueryFn } from "@/lib/api";
import { buildReadySteps, buildTemplate } from "./templates";

const FRESH_FOR_MS = 60 * 1000;

export function useTemplates() {
  const queryClient = useQueryClient();
  const { data: auth } = useAuthContext();
  const schoolName = auth?.school?.name ?? "the school";

  async function loadSchool() {
    const [campuses, grades] = await Promise.all([
      queryClient.fetchQuery({
        queryKey: ["campuses"],
        queryFn: campusesQueryFn,
        staleTime: FRESH_FOR_MS,
      }),
      queryClient.fetchQuery({
        queryKey: ["grades", {}],
        queryFn: () => gradesQueryFn({}),
        staleTime: FRESH_FOR_MS,
      }),
    ]);
    return {
      name: schoolName,
      campuses: campuses.map(({ name }) => name),
      grades: [...new Set(grades.map(({ label, name }) => label || name))],
    };
  }

  const loadTemplate = async (id: string) =>
    buildTemplate(id, await loadSchool());

  const loadReadySteps = async () => buildReadySteps(await loadSchool());

  // The saved draft, or the template's steps while there is none.
  async function loadJourney() {
    const journey = await journeyQueryFn();
    if (journey.draft) return { ...journey, draft: journey.draft };
    const { template, ...draft } = await loadTemplate(journey.template);
    return { ...journey, template, draft };
  }

  return { schoolName, loadTemplate, loadReadySteps, loadJourney };
}
