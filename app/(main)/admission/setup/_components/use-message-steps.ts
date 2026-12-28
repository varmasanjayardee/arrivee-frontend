import { useQuery } from "@tanstack/react-query";
import { getOrderedSteps } from "../journey/_components/definition";
import { useTemplates } from "../journey/_components/use-templates";
import { LEAD_STEP, type MessageStep } from "./message";

// The enquiry, then every step of the journey that is on.
export function useMessageSteps() {
  const { loadJourney } = useTemplates();

  return useQuery({
    queryKey: ["message-steps"],
    queryFn: async (): Promise<MessageStep[]> => {
      const { draft } = await loadJourney();
      return [
        LEAD_STEP,
        ...getOrderedSteps(draft).filter(({ enabled }) => enabled),
      ];
    },
  });
}
