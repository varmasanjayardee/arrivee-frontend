import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SettingsHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <Link
        href="/settings"
        className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Settings
      </Link>
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
      <p className="mt-1 text-muted-foreground">{description}</p>
    </div>
  );
}
