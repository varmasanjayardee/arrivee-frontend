import type { StaffKind, StaffType } from "@/lib/types";

export const STAFF_TEXT: Record<
  StaffKind,
  { title: string; label: string; description: string }
> = {
  counsellor: {
    title: "Counsellors",
    label: "counsellor",
    description: "Counsellors work with families at one campus.",
  },
  guard: {
    title: "Gate guards",
    label: "gate guard",
    description: "Guards check visitors in at one gate.",
  },
  reception: {
    title: "Reception",
    label: "receptionist",
    description: "Reception approves walk-in visitors and helps families.",
  },
  finance: {
    title: "Finance team",
    label: "finance member",
    description: "Finance sets up fees and checks the fees families pay.",
  },
};

export const COUNSELLOR_TYPES = [
  { value: "11", label: "Admission Counsellor" },
  { value: "13", label: "Admission Manager" },
  { value: "12", label: "Head of Admissions" },
];

export function getStaffName(staff: StaffType) {
  return [staff.honorific, staff.first_name, staff.middle_name, staff.last_name]
    .filter(Boolean)
    .join(" ");
}
