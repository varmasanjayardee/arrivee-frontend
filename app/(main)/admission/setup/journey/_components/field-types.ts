import {
  AlignLeft,
  Calendar,
  ChevronDown,
  CircleDot,
  Clock,
  CreditCard,
  Hash,
  Info,
  ListChecks,
  Mail,
  Phone,
  Tag,
  ToggleRight,
  Type,
  Upload,
  type LucideIcon,
} from "lucide-react";
import type { JourneyFieldType, JourneyOwner } from "@/lib/types";

export const FIELD_TYPES: Record<
  JourneyFieldType,
  { name: string; icon: LucideIcon }
> = {
  text: { name: "Short text", icon: Type },
  textarea: { name: "Long text", icon: AlignLeft },
  email: { name: "Email", icon: Mail },
  tel: { name: "Phone", icon: Phone },
  number: { name: "Number", icon: Hash },
  date: { name: "Date", icon: Calendar },
  select: { name: "Dropdown", icon: ChevronDown },
  seg: { name: "Single choice", icon: CircleDot },
  chips: { name: "Multiple choice", icon: ListChecks },
  tags: { name: "Tags", icon: Tag },
  toggle: { name: "Yes or no", icon: ToggleRight },
  file: { name: "File upload", icon: Upload },
  note: { name: "Note", icon: Info },
  slot: { name: "Visit slots", icon: Clock },
  payment: { name: "Payment", icon: CreditCard },
};

// Visit slots and payments exist only as linked fields.
export const PICKABLE_TYPES = (
  Object.keys(FIELD_TYPES) as JourneyFieldType[]
).filter((type) => type !== "slot" && type !== "payment");

const TYPES_WITH_CHOICES: JourneyFieldType[] = ["select", "seg", "chips"];
const FULL_WIDTH_TYPES: JourneyFieldType[] = [
  "textarea",
  "note",
  "file",
  "chips",
  "tags",
  "slot",
  "payment",
];

export const hasChoices = (type: JourneyFieldType) =>
  TYPES_WITH_CHOICES.includes(type);
export const isFullWidth = (type: JourneyFieldType) =>
  FULL_WIDTH_TYPES.includes(type);
export const getDefaultOptions = (type: JourneyFieldType) =>
  hasChoices(type) ? ["Option one", "Option two", "Option three"] : [];

export const OWNERS: Record<JourneyOwner, { label: string; hint: string }> = {
  family: { label: "Family", hint: "Families fill in the form." },
  admissions: {
    label: "Admissions",
    hint: "Your team fills it in. Families see a status.",
  },
  auto: { label: "Automatic", hint: "It completes on its own." },
};
