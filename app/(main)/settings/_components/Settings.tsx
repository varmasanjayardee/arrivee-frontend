"use client";

import Link from "next/link";
import {
  Bell,
  ChevronRight,
  CircleHelp,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { useAuthContext } from "@/context/auth-provider";
import ChangePasswordDialog from "./ChangePasswordDialog";
import SettingsRow, { rowClassName } from "./SettingsRow";

export default function Settings() {
  const { data } = useAuthContext();
  if (!data) return null;

  const { user, school, campus } = data;
  const name = user.name || user.email;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Link
        href="/settings/profile"
        className="flex items-center gap-5 rounded-xl border bg-card p-6 transition-colors hover:border-highlight"
      >
        <UserAvatar
          name={name}
          photoUrl={user.photo_url}
          className="size-20 text-2xl"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xl font-bold">{name}</span>
          <span className="block truncate text-muted-foreground">
            {[user.role, campus?.name].filter(Boolean).join(", ")}
          </span>
          {user.name && (
            <span className="block truncate text-sm text-muted-foreground">
              {user.email}
            </span>
          )}
          {school && (
            <span className="mt-3 inline-block max-w-full truncate rounded-full bg-highlight-soft px-3 py-1 text-sm font-semibold text-highlight">
              {school.name}
            </span>
          )}
        </span>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
      </Link>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Account</h2>
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          <li className={rowClassName}>
            <SettingsRow
              icon={Bell}
              title="Notifications"
              description="Arrivals, receipts and decisions. Coming soon."
              isComingSoon
            />
          </li>
          <li>
            <Link
              href="/settings/profile"
              className={`${rowClassName} hover:bg-muted`}
            >
              <SettingsRow
                icon={UserRound}
                title="Profile"
                description="Your personal and contact details."
              />
            </Link>
          </li>
          <li>
            <Link
              href="/settings/preferences"
              className={`${rowClassName} hover:bg-muted`}
            >
              <SettingsRow
                icon={SlidersHorizontal}
                title="Preferences"
                description="Light or dark, and your accent colour."
              />
            </Link>
          </li>
          <li>
            <ChangePasswordDialog />
          </li>
          <li className={rowClassName}>
            <SettingsRow
              icon={CircleHelp}
              title="Support"
              description="Help with Arrivee. Coming soon."
              isComingSoon
            />
          </li>
        </ul>
      </section>
    </div>
  );
}
