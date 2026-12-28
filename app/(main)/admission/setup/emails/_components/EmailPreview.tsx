import { useState } from "react";
import CopyButton from "@/app/(main)/_components/CopyButton";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { useAuthContext } from "@/context/auth-provider";
import { useDebounce } from "@/hooks/use-debounce";
import { sendTestEmailMutationFn } from "@/lib/api";
import type { EmailBrandType, EmailTemplateInput } from "@/lib/types";
import { cn } from "@/lib/utils";
import { fillText } from "../../_components/message";
import { requiredEmail } from "../../_components/schema";
import TestButton from "../../_components/TestButton";
import { useSampleValues } from "../../_components/use-sample-values";
import { emailBrandSchema, emailSchema, getUnfilled } from "./email";
import { getEmailHtml } from "./email-html";

const WIDTHS = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
];

export default function EmailPreview({
  email,
  brand,
}: {
  email: EmailTemplateInput;
  brand: EmailBrandType;
}) {
  const [width, setWidth] = useState("desktop");
  const { data: auth } = useAuthContext();
  const values = useSampleValues();
  const problem = [
    emailSchema.safeParse(email),
    emailBrandSchema.safeParse(brand),
  ].find(({ success }) => !success)?.error?.issues[0].message;
  const html = getEmailHtml(email, brand, values);
  // The frame loads again on every change, so it waits for a pause in typing.
  const shownHtml = useDebounce(html);
  const unfilled = getUnfilled(email);

  return (
    <section
      aria-label="Preview"
      className="flex min-w-0 flex-1 shrink-0 flex-col gap-3 bg-muted/50 p-4 lg:shrink"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          label="Preview width"
          options={WIDTHS}
          value={width}
          onChange={setWidth}
        />
        <div className="flex gap-2">
          <TestButton
            noun="email"
            description="Sends what the preview shows, with sample details."
            problem={problem}
            schema={requiredEmail}
            inputProps={{
              type: "email",
              autoComplete: "email",
              placeholder: "name@school.org",
              defaultValue: auth?.user.email,
            }}
            mutationFn={(to) =>
              sendTestEmailMutationFn({ to, template: email, brand, values })
            }
          />
          <CopyButton label="Copy HTML" text={html} />
        </div>
      </div>
      <div>
        <p className="text-lg font-bold tracking-tight wrap-anywhere">
          {fillText(email.subject, values) || "No subject yet"}
        </p>
        <p className="text-muted-foreground wrap-anywhere">
          From {brand.from_name || "Admissions Team"}
          {brand.reply_to && `, replies go to ${brand.reply_to}`}. Filled with
          sample details; each family sees their own.
        </p>
        {unfilled.length > 0 && (
          <p className="mt-1 font-semibold text-warning">
            Sent blank, because Arrivee doesn&apos;t record it yet:{" "}
            {unfilled.map((name) => `{${name}}`).join(", ")}
          </p>
        )}
      </div>
      {/* An empty sandbox blocks scripts: the email holds what admins typed. */}
      <iframe
        title="Email preview"
        sandbox=""
        srcDoc={shownHtml}
        className={cn(
          "h-160 w-full rounded-lg border bg-white lg:h-auto lg:min-h-0 lg:flex-1",
          width === "phone" && "mx-auto max-w-94",
        )}
      />
    </section>
  );
}
