import RoleGuard from "../../_components/RoleGuard";

export default function SlotsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard desks={["counsellor"]}>{children}</RoleGuard>;
}
