import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function BackLink({ href }: { href: string }) {
  // Next's Link doesn't fire "hashchange", which the login page listens to.
  const Tag = href.startsWith("#") ? "a" : Link;

  return (
    <Tag
      href={href}
      className="mb-4 -ml-1 inline-flex h-9 items-center gap-1.5 self-start rounded-full pr-2.5 pl-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ChevronLeft aria-hidden className="size-4.5" />
      Back
    </Tag>
  );
}
