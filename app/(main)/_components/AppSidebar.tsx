"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import Logo, { LogoMark } from "@/components/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuthContext } from "@/context/auth-provider";
import { useCampusHref } from "@/hooks/use-campus";
import { cn } from "@/lib/utils";
import UserAvatar from "./UserAvatar";

export type NavGroup = {
  title: string;
  items: {
    title: string;
    url: string;
    icon: LucideIcon;
    step?: number;
    count?: number;
  }[];
};

function getActiveUrl(nav: NavGroup[], pathname: string) {
  return nav
    .flatMap((group) => group.items.map((item) => item.url))
    .filter((url) => pathname === url || pathname.startsWith(`${url}/`))
    .sort((a, b) => b.length - a.length)[0];
}

function filterNav(nav: NavGroup[], search: string) {
  const text = search.trim().toLowerCase();
  return nav
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.title.toLowerCase().includes(text),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export default function AppSidebar({ nav }: { nav: NavGroup[] }) {
  const pathname = usePathname();
  const getHref = useCampusHref();
  const activeUrl = getActiveUrl(nav, pathname);
  const { data } = useAuthContext();
  const { state, isMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const isFolded = state === "collapsed" && !isMobile;
  const name = data?.user.name || data?.user.email || "";
  const groups = filterNav(nav, isFolded ? "" : search);
  const closeMobile = () => setOpenMobile(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Sidebar collapsible="icon">
      <div className="flex min-h-0 flex-1 flex-col bg-sidebar-blend">
        <SidebarHeader
          className={cn(
            "relative h-16 shrink-0 flex-row items-center px-5",
            isFolded && "justify-center px-0",
          )}
        >
          {isFolded ? (
            <Link href="/home" aria-label="Arrivee">
              <LogoMark className="h-9" />
            </Link>
          ) : (
            <Logo url="/home" />
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={
              isMobile
                ? "Close the menu"
                : isFolded
                  ? "Expand the menu"
                  : "Collapse the menu"
            }
            className={cn(
              "flex size-11 items-center justify-center rounded-full outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              isMobile
                ? "ml-auto hover:bg-sidebar-accent"
                : "absolute top-3 -right-5 z-10 border-4 border-background bg-sidebar hover:bg-(--sidebar-middle)",
            )}
          >
            {isMobile ? (
              <X className="size-4" />
            ) : (
              <ChevronLeft
                className={cn(
                  "size-4 transition-transform",
                  isFolded && "rotate-180",
                )}
              />
            )}
          </button>
        </SidebarHeader>
        <Link
          href="/settings"
          title={isFolded ? name : "Your settings and profile"}
          aria-label={`${name}, settings`}
          aria-current={pathname === "/settings" ? "page" : undefined}
          onClick={closeMobile}
          className={cn(
            "group/profile mx-3 mb-3 flex shrink-0 items-center gap-3 rounded-full bg-sidebar-foreground/15 px-3 py-2.5 outline-hidden transition-colors hover:bg-sidebar-foreground/20 focus-visible:ring-2 focus-visible:ring-sidebar-ring",
            isFolded && "justify-center px-2",
          )}
        >
          <UserAvatar
            name={name}
            photoUrl={data?.user.photo_url ?? null}
            className="size-8 bg-sidebar-primary text-xs text-sidebar-primary-foreground"
          />
          {!isFolded && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{name}</span>
                <span className="block truncate text-xs text-sidebar-foreground/70">
                  {data?.user.role}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-sidebar-foreground/60 transition-transform group-hover/profile:translate-x-0.5" />
            </>
          )}
        </Link>
        {!isFolded && (
          <div className="relative mx-3 mb-1.5 shrink-0">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <SidebarInput
              ref={searchRef}
              type="search"
              aria-label="Search the menu"
              aria-keyshortcuts="Meta+K Control+K"
              placeholder="Search"
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="peer h-10 rounded-lg border-sidebar-border bg-transparent pr-12 pl-9 placeholder:text-sidebar-foreground/60 focus-visible:border-sidebar-primary dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-sidebar-border px-1.5 font-sans text-[0.6875rem] text-sidebar-foreground/60 peer-focus-visible:hidden"
            >
              ⌘K
            </kbd>
          </div>
        )}
        <SidebarContent className="px-3 pb-4 group-data-[collapsible=icon]:overflow-auto">
          {groups.length === 0 && (
            <p className="px-3 pt-4 text-sm text-sidebar-foreground/70">
              No menu item matches “{search.trim()}”
            </p>
          )}
          {groups.map((group) => (
            <SidebarGroup key={group.title} className="p-0">
              {isFolded ? (
                <hr className="mx-2 my-3 border-sidebar-border" />
              ) : (
                <SidebarGroupLabel className="h-auto px-3 pt-3.5 pb-1.5 text-[0.625rem] font-bold tracking-widest text-sidebar-foreground/60 uppercase">
                  {group.title}
                </SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        isActive={item.url === activeUrl}
                        tooltip={item.title}
                        className="h-10 gap-3 rounded-full px-3 text-[0.9375rem] group-data-[collapsible=icon]:h-10! group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:justify-center data-active:bg-sidebar-primary data-active:font-semibold data-active:text-sidebar-primary-foreground data-active:hover:bg-sidebar-primary data-active:hover:text-sidebar-primary-foreground"
                        render={
                          <Link
                            href={getHref(item.url)}
                            aria-current={
                              item.url === activeUrl ? "page" : undefined
                            }
                            onClick={closeMobile}
                          />
                        }
                      >
                        {item.step ? (
                          <span
                            aria-hidden
                            className="flex size-4.5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-current text-[0.625rem] font-bold"
                          >
                            {item.step}
                          </span>
                        ) : (
                          <item.icon />
                        )}
                        <span className={isFolded ? "sr-only" : ""}>
                          {item.title}
                        </span>
                        {!isFolded && item.count !== undefined && (
                          <span className="ml-auto flex h-5.5 min-w-5.5 shrink-0 items-center justify-center rounded-full bg-current/20 px-1.5 text-xs font-bold tabular-nums">
                            {item.count}
                          </span>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </div>
    </Sidebar>
  );
}
