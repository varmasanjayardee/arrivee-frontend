import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import AppSidebar, { type NavGroup } from "./AppSidebar";
import Header from "./Header";

export default function DashboardLayout({
  nav,
  header,
  children,
}: {
  nav: NavGroup[];
  header?: React.ReactNode;
  children: React.ReactNode;
}) {
  // RoleGuard renders this only after sign-in loads in the browser, so document exists.
  const isOpen = !document.cookie.includes("sidebar_state=false");

  return (
    <SidebarProvider
      defaultOpen={isOpen}
      style={
        {
          "--sidebar-width": "19rem",
          "--sidebar-width-icon": "4.75rem",
        } as React.CSSProperties
      }
    >
      <AppSidebar nav={nav} />
      <SidebarInset className="min-w-0">
        <Header>{header}</Header>
        <div className="mx-auto w-full max-w-350 flex-1 p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
