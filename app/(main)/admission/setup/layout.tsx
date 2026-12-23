import RoleGuard from "../../_components/RoleGuard";

export default function SetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard desks={["admin"]}>{children}</RoleGuard>;
}
