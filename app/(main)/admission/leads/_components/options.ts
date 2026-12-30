import type { LeadFamilyType, LeadFilters } from "@/lib/types";

export const CHANNELS = [
  { value: "walk_in", label: "Walk-in", via: "a walk-in" },
  { value: "phone", label: "Phone call", via: "a phone call" },
  { value: "website", label: "Website", via: "the website" },
  { value: "portal", label: "Family portal", via: "the family portal" },
  { value: "referral", label: "Referral", via: "a referral" },
  { value: "event", label: "Event", via: "an event" },
  { value: "social", label: "Social media", via: "social media" },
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
