import { sendTestWhatsAppMutationFn } from "@/lib/api";
import type { WhatsAppTemplateType } from "@/lib/types";
import { fillText } from "../../_components/message";
import { mobileNumber } from "../../_components/schema";
import TestButton from "../../_components/TestButton";
import { useSampleValues } from "../../_components/use-sample-values";

// WhatsApp shows *words in stars* in bold.
const renderText = (text: string) =>
  text
    .split(/\*(\S(?:[^*\n]*\S)?)\*/)
    .map((part, index) =>
      index % 2 ? <strong key={index}>{part}</strong> : part,
    );

export default function WhatsAppPreview({
  message,
  body,
}: {
  message?: WhatsAppTemplateType;
  body: string;
}) {
  const values = useSampleValues();
  const text = fillText(body, values).trim();

  return (
    <section
      aria-label="Preview"
      className="flex min-w-0 flex-1 shrink-0 flex-col items-center gap-4 bg-muted/50 p-4 lg:shrink lg:overflow-y-auto"
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <h3 className="text-[0.9375rem] font-bold">Preview</h3>
        {message?.live_body && (
          <TestButton
            noun="message"
            description="Sends the approved text on WhatsApp, with sample details."
            schema={mobileNumber}
            inputProps={{
              type: "tel",
              autoComplete: "tel",
              placeholder: "98765 43210",
            }}
            mutationFn={(to) =>
              sendTestWhatsAppMutationFn(message.id, { to, values })
            }
          />
        )}
      </div>
      <div className="flex min-h-120 w-full max-w-80 flex-col overflow-hidden rounded-4xl border-8 border-foreground/80 bg-success/10">
        <p className="border-b bg-card py-3 text-center text-sm font-semibold">
          Arrivee
        </p>
        <p className="m-3 max-w-[90%] self-start rounded-2xl rounded-tl-sm bg-card px-3 py-2 text-sm whitespace-pre-wrap shadow-xs wrap-anywhere">
          {text ? renderText(text) : "Your message shows here."}
        </p>
      </div>
      <p className="max-w-80 text-center text-muted-foreground">
        Filled with sample details; each family sees their own.
      </p>
    </section>
  );
}
