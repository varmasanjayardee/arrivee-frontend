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
import AboutDialog from "./AboutDialog";
import SecurityDialog from "./SecurityDialog";
import SettingsRow, { ROW_CLASS } from "./SettingsRow";

const LIST_CLASS = "divide-y overflow-hidden rounded-2xl border bg-card";
const LINK_CLASS = `${ROW_CLASS} hover:bg-muted`;

export default function Settings() {
  const { data } = useAuthContext();
  if (!data) return null;

  const { user, school, campus } = data;
  const name = user.name || user.email;
  const details = [user.role, campus?.name, school?.name].filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Settings</h1>
      <section className="flex flex-col items-center pt-8 pb-3 text-center">
        <UserAvatar
          name={name}
          photoUrl={user.photo_url}
          className="size-28 border-6 border-background text-3xl outline-6 outline-highlight"
        />
        <Link
          href="/settings/profile"
          className="mt-6 flex max-w-full items-center gap-2 rounded-full border bg-card px-6 py-2 text-sm font-semibold shadow-sm transition-colors hover:bg-muted"
        >
          <span className="truncate">{name}</span>
          <ChevronRight className="size-5 shrink-0" />
        </Link>
        {user.name && (
          <p className="mt-2 max-w-full truncate text-lg text-muted-foreground">
            {user.email}
          </p>
        )}
        <p className="mt-1 text-sm text-muted-foreground first-letter:uppercase">
          {details.join(" · ")}
        </p>
      </section>
      <ul className={LIST_CLASS}>
        <li>
          <AboutDialog />
        </li>
        <li>
          <Link href="/settings/profile" className={LINK_CLASS}>
            <SettingsRow icon={UserRound} title="Profile" />
          </Link>
        </li>
      </ul>
      <ul className={LIST_CLASS}>
        <li>
          <SecurityDialog />
        </li>
        <li>
          <Link href="/settings/preferences" className={LINK_CLASS}>
            <SettingsRow icon={SlidersHorizontal} title="Preferences" />
          </Link>
        </li>
        <li className={ROW_CLASS}>
          <SettingsRow icon={Bell} title="Notifications" isComingSoon />
        </li>
        <li className={ROW_CLASS}>
          <SettingsRow icon={CircleHelp} title="Support" isComingSoon />
        </li>
      </ul>
    </div>
  );
}
