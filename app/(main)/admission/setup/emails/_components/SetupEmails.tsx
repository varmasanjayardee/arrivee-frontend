"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mail, Palette } from "lucide-react";
import ListPage from "@/app/(main)/_components/ListPage";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { emailSetupQueryFn } from "@/lib/api";
import type { EmailTemplateType } from "@/lib/types";
import {
  getWhenText,
  LEAD_STEP,
  type MessageStep,
} from "../../_components/message";
import StepMessages, { type StepMessage } from "../../_components/StepMessages";
import { useMessageSteps } from "../../_components/use-message-steps";
import { countOf } from "../../journey/_components/definition";
import { createEmail, emailSchema } from "./email";
import EmailBrandForm from "./EmailBrandForm";
import EmailForm from "./EmailForm";

// Without a step it edits the branding; without an email it adds one.
type Editing = { step?: MessageStep; emailId?: number };

function toMessage(email: EmailTemplateType): StepMessage {
  const isValid = emailSchema.safeParse(email).success;
  return {
    id: email.id,
    text: email.subject,
    when: getWhenText(email),
    isOn: email.on,
    badge: !isValid ? "Needs fixing" : email.on ? "On" : "Off",
    variant: !isValid ? "warning" : email.on ? "success" : "secondary",
  };
}

export default function SetupEmails() {
  const [editing, setEditing] = useState<Editing>({});
  const [isOpen, setIsOpen] = useState(false);
  const setupQuery = useQuery({
    queryKey: ["email-setup"],
    queryFn: emailSetupQueryFn,
  });
  const stepsQuery = useMessageSteps();

  function open(next: Editing) {
    setEditing(next);
    setIsOpen(true);
  }

  const close = () => setIsOpen(false);

  return (
    <ListPage
      title="Emails"
      description="The emails parents and guardians get at each step: straight away, after a wait, or as a reminder when a step isn't done."
      query={setupQuery}
      skeleton={<CardsSkeleton />}
      action={
        setupQuery.data && (
          <Button variant="outline" onClick={() => open({})}>
            <Palette />
            Email branding
          </Button>
        )
      }
    >
      {({ templates, brand }) => {
        const { step, emailId } = editing;
        const email = templates.find(({ id }) => id === emailId);
        return (
          <>
            <QueryContent query={stepsQuery} skeleton={<CardsSkeleton />}>
              {(steps) => (
                <div className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">
                    {countOf(
                      templates.filter(
                        ({ on, step_id }) =>
                          on && steps.some(({ id }) => id === step_id),
                      ).length,
                      "email",
                    )}{" "}
                    on
                  </p>
                  {steps.map((item, index) => (
                    <StepMessages
                      key={item.id}
                      title={index ? `${index}. ${item.title}` : item.title}
                      noun="email"
                      icon={Mail}
                      messages={templates
                        .filter(({ step_id }) => step_id === item.id)
                        .map(toMessage)}
                      onOpen={(id) => open({ step: item, emailId: id })}
                    />
                  ))}
                </div>
              )}
            </QueryContent>
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[min(80rem,95vw)]">
                <SheetHeader>
                  <SheetTitle className="pr-8">
                    {step ? email?.subject || "New email" : "Email branding"}
                  </SheetTitle>
                  <SheetDescription>
                    {step?.title ?? "How every email to families looks"}
                  </SheetDescription>
                </SheetHeader>
                {step ? (
                  <EmailForm
                    key={emailId}
                    step={step}
                    email={email}
                    brand={brand}
                    onOpen={(id) => open({ step, emailId: id })}
                    onClose={close}
                  />
                ) : (
                  <EmailBrandForm
                    brand={brand}
                    sample={templates[0] ?? createEmail(LEAD_STEP)}
                    onClose={close}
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
