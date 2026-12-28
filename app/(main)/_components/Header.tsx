import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuthContext } from "@/context/auth-provider";
import NotificationBell from "./NotificationBell";

export default function Header({ children }: { children?: ReactNode }) {
  const { data } = useAuthContext();

  return (
    <header className="flex h-16 items-center gap-4 border-b px-4 md:px-7">
      <SidebarTrigger className="md:hidden" />
      {children || (
        <p className="truncate text-sm font-semibold">
          {data?.campus?.name ?? data?.school?.name}
        </p>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-3">
        <Badge variant="secondary">{data?.user.role}</Badge>
        <NotificationBell />
      </div>
    </header>
  );
}
