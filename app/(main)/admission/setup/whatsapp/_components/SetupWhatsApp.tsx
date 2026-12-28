"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import ListPage from "@/app/(main)/_components/ListPage";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { whatsAppTemplatesQueryFn } from "@/lib/api";
import type { WhatsAppTemplateType } from "@/lib/types";
import { getWhenText, type MessageStep } from "../../_components/message";
import StepMessages, { type StepMessage } from "../../_components/StepMessages";
import { useMessageSteps } from "../../_components/use-message-steps";
import { countOf } from "../../journey/_components/definition";
import { isSending, WHATSAPP_KEY, STATUS_VARIANTS } from "./whatsapp";
import WhatsAppForm from "./WhatsAppForm";

function toMessage(message: WhatsAppTemplateType): StepMessage {
  const isApproved = message.status === "approved";
  return {
    id: message.id,
    text: message.body,
    when: `${getWhenText(message)}${!isApproved && isSending(message) ? ". The last approved text is still sent." : ""}`,
    isOn: message.on,
    badge: isApproved ? (message.on ? "On" : "Off") : message.status_label,
    variant:
      isApproved && !message.on ? "secondary" : STATUS_VARIANTS[message.status],
  };
}

export default function SetupWhatsApp() {
  const [editing, setEditing] = useState<{ step: MessageStep; id?: number }>();
  const [isOpen, setIsOpen] = useState(false);
  const query = useQuery({
    queryKey: WHATSAPP_KEY,
    queryFn: whatsAppTemplatesQueryFn,
  });
  const stepsQuery = useMessageSteps();

  return (
    <ListPage
      title="WhatsApp"
      description="The WhatsApp messages parents and guardians get at each step: straight away, after a wait, or as a reminder when a step isn't done. Each text is approved before it can be sent."
      query={query}
      skeleton={<CardsSkeleton />}
    >
      {(templates) => {
        const message = templates.find(({ id }) => id === editing?.id);
        return (
          <>
            <QueryContent query={stepsQuery} skeleton={<CardsSkeleton />}>
              {(steps) => (
                <div className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">
                    {countOf(
                      templates.filter(
                        (item) =>
                          isSending(item) &&
                          steps.some(({ id }) => id === item.step_id),
                      ).length,
                      "message",
                    )}{" "}
                    on
                  </p>
                  {steps.map((step, index) => (
                    <StepMessages
                      key={step.id}
                      title={index ? `${index}. ${step.title}` : step.title}
                      noun="message"
                      icon={MessageCircle}
                      messages={templates
                        .filter(({ step_id }) => step_id === step.id)
                        .map(toMessage)}
                      onOpen={(id) => {
                        setEditing({ step, id });
                        setIsOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </QueryContent>
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-5xl">
                <SheetHeader>
                  <SheetTitle>
                    {message ? "Edit message" : "New message"}
                  </SheetTitle>
                  <SheetDescription>{editing?.step.title}</SheetDescription>
                </SheetHeader>
                {editing && (
                  <WhatsAppForm
                    key={editing.id}
                    step={editing.step}
                    message={message}
                    onClose={() => setIsOpen(false)}
                  />
                )}
              </SheetContent>
            </Sheet>
          </>
        );
      }}
    </ListPage>
  );
}
