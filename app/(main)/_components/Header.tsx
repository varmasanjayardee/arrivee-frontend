import { SidebarTrigger } from "@/components/ui/sidebar";
import LogoutButton from "./LogoutButton";

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-end gap-4 border-b px-4">
      <SidebarTrigger className="mr-auto md:hidden" />
      <LogoutButton />
    </header>
  );
}
