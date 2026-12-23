import Link from "next/link";
import { ArrowRight, Building2, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const DOOR_CLASS =
  "group/door flex items-center gap-4 rounded-3xl border-[1.5px] p-4 transition hover:border-(--door) hover:shadow-[0_14px_34px_-6px_color-mix(in_oklab,var(--door)_30%,transparent)] motion-safe:hover:-translate-y-px sm:gap-5 sm:py-5 sm:pr-5 sm:pl-6";

function Door({
  icon: Icon,
  question,
  label,
}: {
  icon: LucideIcon;
  question: string;
  label: string;
}) {
  return (
    <>
      <span className="grid size-12 shrink-0 place-items-center rounded-[1.125rem] bg-(--door) text-white shadow-[0_10px_22px_-4px_color-mix(in_oklab,var(--door)_45%,transparent)] sm:size-14">
        <Icon aria-hidden className="size-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-muted-foreground">
          {question}
        </span>
        <span className="block text-[1.0625rem] leading-tight font-bold tracking-tight sm:text-[1.4375rem]">
          {label}
        </span>
      </span>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted transition-colors group-hover/door:bg-(--door) group-hover/door:text-white">
        <ArrowRight aria-hidden className="size-5" />
      </span>
    </>
  );
}

export default function Welcome({ signInHref }: { signInHref: string }) {
  return (
    <div className="mt-8 grid gap-3.5">
      <Link
        href="/arrivee-setup"
        className={cn(DOOR_CLASS, "[--door:var(--arv-orange)]")}
      >
        <Door icon={Building2} question="New here?" label="Set up your school" />
      </Link>
      <a
        href={signInHref}
        className={cn(DOOR_CLASS, "[--door:var(--arv-blue)]")}
      >
        <Door icon={User} question="Already with Arrivee?" label="Sign in" />
      </a>
    </div>
  );
}
