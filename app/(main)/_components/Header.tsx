"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuthContext } from "@/context/auth-provider";
import LogoutButton from "./LogoutButton";

export default function Header() {
  const { data } = useAuthContext();

  return (
    <header className="flex h-16 items-center gap-4 border-b px-4">
      <SidebarTrigger />
      <div className="ml-auto min-w-0 text-right text-sm">
        <p className="truncate font-medium">
          {data?.user.name || data?.user.email}
        </p>
        <p className="truncate text-muted-foreground">{data?.user.role}</p>
      </div>
      <LogoutButton />
    </header>
  );
}
