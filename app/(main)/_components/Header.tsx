import type { ReactNode } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import LogoutButton from "./LogoutButton";

export default function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="flex h-16 items-center gap-4 border-b px-4 md:px-7">
      <SidebarTrigger className="md:hidden" />
      {children}
      <div className="ml-auto flex shrink-0 items-center gap-4">
        <LogoutButton />
      </div>
    </header>
  );
}
