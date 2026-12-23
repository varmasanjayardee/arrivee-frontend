import type { LeadFamilyType, LeadFilters } from "@/lib/types";

export const CHANNELS = [
  { value: "walk_in", label: "Walk-in" },
  { value: "phone", label: "Phone call" },
  { value: "website", label: "Website" },
  { value: "portal", label: "Family portal" },
  { value: "referral", label: "Referral" },
  { value: "event", label: "Event" },
  { value: "social", label: "Social media" },
  { value: "other", label: "Other" },
];

export const HEATS = [
  { value: "hot", label: "Hot" },
  { value: "warm", label: "Warm" },
  { value: "cool", label: "Cool" },
];

type LeadView = { value: string; label: string; filters: LeadFilters };

export const ADMIN_VIEWS: LeadView[] = [
  { value: "all", label: "All leads", filters: {} },
  { value: "calls", label: "To call", filters: { view: "to_call" } },
  { value: "free", label: "Unassigned", filters: { counsellor: "none" } },
];

export const COUNSELLOR_VIEWS: LeadView[] = [
  {
    value: "calls",
    label: "To call",
    filters: { view: "to_call", counsellor: "me" },
  },
  { value: "mine", label: "My leads", filters: { counsellor: "me" } },
  { value: "all", label: "All leads", filters: {} },
  { value: "free", label: "Unassigned", filters: { counsellor: "none" } },
];

export const getFamilyName = ({ name, email }: LeadFamilyType) => name || email;

export const getToday = () => new Date().toLocaleDateString("en-CA");
