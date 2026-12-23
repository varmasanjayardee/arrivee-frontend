import { ExternalLink } from "lucide-react";
import CopyButton from "@/app/(main)/_components/CopyButton";
import FormField from "@/app/(main)/_components/FormField";
import SwitchField from "@/app/(main)/_components/SwitchField";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { SchoolBrandType } from "@/lib/types";

export default function PortalAddress({
  draft,
  saved,
  domain,
  error,
  onChange,
}: {
  draft: SchoolBrandType;
  saved: SchoolBrandType;
  domain: string;
  error?: string;
  onChange: (changes: Partial<SchoolBrandType>) => void;
}) {
  function handleSubdomainChange(value: string) {
    const subdomain = value.toLowerCase().replace(/[^a-z0-9-]/g, "");
    onChange(subdomain ? { subdomain } : { subdomain, is_subdomain: false });
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-6 text-sm">
      <div>
        <h2 className="text-base font-semibold">Portal address</h2>
        <p className="mt-1 text-muted-foreground">
          Where families sign in and apply. Share this link on your website and
          in your messages.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={saved.portal_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-w-0 items-center gap-1 font-medium underline underline-offset-4"
        >
          <span className="truncate">
            {saved.portal_url.replace(/^https?:\/\//, "")}
          </span>
          <ExternalLink className="size-3.5 shrink-0" />
        </a>
        <CopyButton label="Copy link" text={saved.portal_url} />
        <Badge variant="secondary">School code {saved.code}</Badge>
      </div>
      <p className="text-muted-foreground">
        {saved.is_subdomain
          ? `The old address ${domain}/${saved.code} sends families here.`
          : "The code never changes, so links you've already shared keep working."}
      </p>
      <SwitchField
        name="is_subdomain"
        label="Use a subdomain"
        description={`Families open ${draft.subdomain || "your-school"}.${domain}`}
        checked={draft.is_subdomain}
        onCheckedChange={(is_subdomain) => onChange({ is_subdomain })}
      />
      <FormField id="subdomain" label="Subdomain" error={error}>
        <div className="flex max-w-md items-center gap-2">
          <Input
            id="subdomain"
            placeholder="green-valley"
            autoComplete="off"
            spellCheck={false}
            value={draft.subdomain ?? ""}
            aria-invalid={!!error}
            aria-describedby="subdomain-error"
            onChange={(event) => handleSubdomainChange(event.target.value)}
          />
          <span className="shrink-0 text-muted-foreground">.{domain}</span>
        </div>
      </FormField>
    </section>
  );
}
