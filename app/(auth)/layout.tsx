import type { ReactNode } from "react";
import Link from "next/link";
import Logo, { LogoMark } from "@/components/logo";

const FOOTER_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/help", label: "Help" },
];

function SmallLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="inline-flex h-11 items-center rounded-full px-3 text-sm text-muted-foreground hover:text-foreground"
    >
      {label}
    </Link>
  );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh flex-1 [--ring:var(--arv-blue)] max-lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(24rem,46fr)_54fr]">
      <section
        aria-label="Arrivee"
        className="relative overflow-hidden bg-brand-blend px-6 pt-6 pb-8 text-white lg:px-12 lg:py-10"
      >
        <Logo url="/login" className="block lg:h-10" />
        <p className="mt-8 text-[2.75rem] leading-none font-bold tracking-tight lg:mt-[15vh] lg:text-[clamp(3.5rem,6.2vw,5.75rem)]">
          The way in.
        </p>
        <p className="mt-3 max-w-[17em] font-medium text-white/90 lg:mt-5 lg:text-[1.0625rem]">
          Admissions, visitors and fees for schools, in one place.
        </p>
        <LogoMark className="pointer-events-none absolute -right-12 -bottom-[70%] h-[150%] opacity-15 lg:-right-16 lg:-bottom-24 lg:h-3/4" />
      </section>
      <main className="flex min-w-0 flex-col px-6 pt-2 pb-5 lg:px-12 lg:pt-7">
        <div className="flex justify-end">
          <SmallLink href="/support" label="Support" />
        </div>
        <div className="mx-auto flex w-full max-w-117 flex-1 flex-col py-3 lg:justify-center lg:py-7">
          {children}
        </div>
        <footer className="flex flex-wrap items-center justify-center text-muted-foreground [&>a+a]:before:-ml-3 [&>a+a]:before:pr-3 [&>a+a]:before:content-['·']">
          {FOOTER_LINKS.map((link) => (
            <SmallLink key={link.href} {...link} />
          ))}
        </footer>
      </main>
    </div>
  );
}
