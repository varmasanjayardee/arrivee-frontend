import { Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const LINK_CLASS =
  "flex min-w-0 items-center gap-2 text-highlight underline-offset-4 outline-none hover:underline focus-visible:underline";

export default function ParentCard({
  relationship,
  name,
  work,
  mobile,
  email,
  isPrimary,
  isAlumnus,
}: {
  relationship: string;
  name: string;
  work?: string;
  mobile: string;
  email: string;
  isPrimary?: boolean;
  isAlumnus?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground first-letter:uppercase">
          {relationship}
        </span>
        {isPrimary && <Badge variant="highlight">Primary contact</Badge>}
        {isAlumnus && <Badge variant="secondary">Alumnus</Badge>}
      </div>
      <p className="text-sm font-semibold break-words">
        {name || "Name not given"}
      </p>
      {work && (
        <p className="text-xs break-words text-muted-foreground">{work}</p>
      )}
      {mobile && (
        <a href={`tel:${mobile}`} className={LINK_CLASS}>
          <Phone className="size-4 shrink-0" />
          {mobile}
        </a>
      )}
      {email && (
        <a href={`mailto:${email}`} className={LINK_CLASS}>
          <Mail className="size-4 shrink-0" />
          <span className="truncate" title={email}>
            {email}
          </span>
        </a>
      )}
    </div>
  );
}
