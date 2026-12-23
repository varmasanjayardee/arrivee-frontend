export type Desk = "admin" | "counsellor" | "guard" | "reception" | "finance";

export const DESK_HOME: Record<Desk, string> = {
  admin: "/admission",
  counsellor: "/admission",
  guard: "/gate",
  reception: "/reception",
  finance: "/finance",
};
