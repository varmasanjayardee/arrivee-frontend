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
  return (
    <SidebarProvider>
      <AppSidebar nav={nav} />
      <SidebarInset>
        <Header />
        <div className="flex-1 p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
