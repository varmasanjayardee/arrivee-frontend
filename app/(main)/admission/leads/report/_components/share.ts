import type { LeadNumbers } from "@/lib/types";
import { getPercent } from "../../../_components/format";

export const getShare = (
  numbers: LeadNumbers,
  name: "interested" | "joined" | "dropped",
) => `${numbers[name]} (${getPercent(numbers[name], numbers.leads)})`;
