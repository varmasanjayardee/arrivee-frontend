import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import AppSidebar, { type NavGroup } from "./AppSidebar";
import Header from "./Header";

export default function DashboardLayout({
  nav,
  children,
}: {
  nav: NavGroup[];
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
      <SidebarInset>
        <Header />
        <div className="flex-1 p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
