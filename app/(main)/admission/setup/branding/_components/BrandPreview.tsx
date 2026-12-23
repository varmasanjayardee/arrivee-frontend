import { useState } from "react";
import { Inter, Lora, Nunito, Poppins } from "next/font/google";
import Image from "next/image";
import { Check, ChevronDown, LockKeyhole, School } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BrandType } from "@/lib/types";
import { getTextColor, isColor } from "./brand";

const inter = Inter({ subsets: ["latin"], preload: false });
const nunito = Nunito({ subsets: ["latin"], preload: false });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  preload: false,
});
const lora = Lora({ subsets: ["latin"], preload: false });

const FONT_CLASSES: Record<string, string> = {
  inter: inter.className,
  nunito: nunito.className,
  poppins: poppins.className,
  lora: lora.className,
};

// The family portal's own look when a school leaves these blank.
const PORTAL = { primary: "#20496A", accent: "#9E292B", paper: "#EEEEEE" };

const PAGES = [
  { value: "apply", label: "Start an application" },
  { value: "signin", label: "Sign in" },
] as const;

const titleClassName = "font-serif text-2xl leading-snug text-balance italic";
const boxClassName = "rounded-lg bg-[#EEEEEE] px-3 text-sm text-neutral-600";

function PreviewInput({
  label,
  hint,
  isSelect = false,
}: {
  label: string;
  hint?: string;
  isSelect?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium">{label}</span>
      <span
        className={`flex h-10 items-center justify-between ${boxClassName}`}
      >
        {hint}
        {isSelect && <ChevronDown className="size-4" />}
      </span>
    </div>
  );
}

export default function BrandPreview({
  brand,
  schoolName,
  campusNames,
}: {
  brand: BrandType;
  schoolName: string;
  campusNames: string[];
}) {
  const [page, setPage] = useState<"apply" | "signin">("apply");
  const primary = isColor(brand.primary) ? brand.primary : PORTAL.primary;
  const accent = isColor(brand.accent) ? brand.accent : PORTAL.accent;
  const textColor = getTextColor(primary);
  const highlights = brand.login_highlights.filter((line) => line.trim());

  const renderButton = (label: string) => (
    <span
      className="flex h-11 items-center justify-center rounded-lg text-sm font-semibold text-white"
      style={{ background: `color-mix(in srgb, ${primary} 45%, black)` }}
    >
      {label}
    </span>
  );

  return (
    <figure className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <figcaption className="text-sm font-semibold">
          What families see
        </figcaption>
        <div role="group" aria-label="Page to preview" className="flex gap-1">
          {PAGES.map(({ value, label }) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={page === value ? "secondary" : "ghost"}
              aria-pressed={page === value}
              onClick={() => setPage(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <div inert className={`@container ${FONT_CLASSES[brand.font || "inter"]}`}>
        <div className="grid @2xl:grid-cols-2">
          <div
            className="flex flex-col gap-4 p-6"
            style={{
              background: PORTAL.paper,
              color: `color-mix(in srgb, ${primary} 85%, black)`,
            }}
          >
            {brand.logo ? (
              <Image
                src={brand.logo}
                alt=""
                width={160}
                height={32}
                unoptimized
                className="h-8 w-fit max-w-40 object-contain"
              />
            ) : (
              <span className="font-serif text-lg tracking-wide uppercase">
                {schoolName}
              </span>
            )}
            <p
              className="mt-4 flex items-center gap-2 text-xs font-semibold tracking-widest uppercase"
              style={{ color: accent }}
            >
              <span
                className="size-2 rounded-full"
                style={{ background: accent }}
              />
              {campusNames[0] ?? "Admissions open"}
            </p>
            <p className={titleClassName}>
              {brand.login_title || `Admissions at ${schoolName}`}
            </p>
            <span className="h-0.5 w-12" style={{ background: accent }} />
            {brand.login_intro && (
              <p className="text-sm leading-relaxed whitespace-pre-line opacity-85">
                {brand.login_intro}
              </p>
            )}
            {highlights.length > 0 && (
              <ul className="flex flex-col gap-2 text-sm opacity-85">
                {highlights.map((line, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span
                      className="mt-2 h-0.5 w-3 shrink-0"
                      style={{ background: accent }}
                    />
                    {line}
                  </li>
                ))}
              </ul>
            )}
            {brand.hero_image && (
              <Image
                src={brand.hero_image}
                alt=""
                width={640}
                height={360}
                unoptimized
                className="aspect-video w-full rounded-lg object-cover"
              />
            )}
            <div className="mt-auto flex items-center gap-3 border-t border-current/15 pt-4 text-xs">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-full"
                style={{ background: primary, color: textColor }}
              >
                <School className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-medium">Office of Admissions</span>
                <span className="block truncate" style={{ color: accent }}>
                  {schoolName}
                </span>
              </span>
            </div>
          </div>
          <div
            className="flex flex-col gap-4 p-6"
            style={{ background: primary, color: textColor }}
          >
            <p
              className="border-b pb-3 text-xs font-semibold tracking-widest uppercase"
              style={{ borderColor: accent }}
            >
              Admissions portal
            </p>
            {page === "apply" ? (
              <>
                <p className={titleClassName}>Begin your application.</p>
                <p className="text-sm opacity-90">
                  A few details to begin. You can add each child and fill in the
                  full form once you&apos;re in.
                </p>
                {campusNames.length > 1 && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium">Campus</span>
                    <div className="grid gap-2 @md:grid-cols-2">
                      {campusNames.slice(0, 2).map((name, index) => (
                        <span
                          key={name}
                          className={`flex items-center justify-between gap-2 border-2 py-2 font-medium ${boxClassName}`}
                          style={{
                            borderColor: index === 0 ? accent : "transparent",
                          }}
                        >
                          <span className="truncate">{name}</span>
                          {index === 0 && (
                            <Check
                              className="size-4 shrink-0"
                              style={{ color: accent }}
                            />
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <PreviewInput label="Your name" />
                <div className="grid gap-3 @md:grid-cols-2">
                  <PreviewInput label="Email" />
                  <PreviewInput label="Mobile" hint="98765 43210" />
                </div>
                <PreviewInput
                  label="Applying for (optional)"
                  hint="Not sure yet"
                  isSelect
                />
                {renderButton("Continue")}
                <p className="text-center text-xs opacity-80">
                  We&apos;ll email you a code to confirm it&apos;s you.
                </p>
                <p className="text-center text-xs opacity-80">
                  Applied before? <u className="font-medium">Sign in</u>
                </p>
              </>
            ) : (
              <>
                <p className={titleClassName}>Welcome back.</p>
                <p className="text-sm opacity-90">
                  Sign in with the email you applied with. We&apos;ll send you a
                  code, so there&apos;s no password to remember.
                </p>
                <PreviewInput label="Email" hint="you@example.com" />
                {renderButton("Send me a code")}
                <p className="text-center text-xs opacity-80">
                  New to the school?{" "}
                  <u className="font-medium">Start an application</u>
                </p>
              </>
            )}
            <div
              className="mt-auto flex flex-wrap justify-between gap-2 border-t pt-3 text-xs"
              style={{ borderColor: accent }}
            >
              <span className="flex items-center gap-1.5">
                <LockKeyhole className="size-3.5 shrink-0" />
                {brand.footer_text || "Encrypted, official admissions process"}
              </span>
              <span>
                {brand.help_phone
                  ? `Help line: ${brand.help_phone}`
                  : brand.help_email}
              </span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
