import Logo, { LogoMark } from "@/components/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid flex-1 max-lg:grid-rows-[auto_1fr] lg:grid-cols-[46fr_54fr]">
      <section
        aria-label="Arrivee"
        className="relative overflow-hidden bg-brand-blend px-6 py-8 text-white lg:px-12 lg:py-10"
      >
        <Logo url="/login" className="block lg:h-10" />
        <p className="mt-8 text-4xl font-bold tracking-tight lg:mt-[15vh] lg:text-7xl">
          The way in.
        </p>
        <p className="mt-3 max-w-xs font-medium lg:text-lg">
          Admissions, visitors and fees for schools, in one place.
        </p>
        <LogoMark className="pointer-events-none absolute -right-16 -bottom-24 h-3/4 opacity-15 max-lg:hidden" />
      </section>
      <main className="mx-auto flex w-full max-w-md flex-col p-6 lg:justify-center">
        {children}
      </main>
    </div>
  );
}
