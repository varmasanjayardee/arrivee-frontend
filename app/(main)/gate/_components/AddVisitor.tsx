"use client";

import type { ReactNode } from "react";
import {
  ArrowRight,
  Building2,
  School,
  Users,
  type LucideIcon,
} from "lucide-react";
import PageHeader from "@/app/(main)/_components/PageHeader";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { cn } from "@/lib/utils";
import EnquiryForm from "../../reception/_components/EnquiryForm";
import ParentVisitor from "./ParentVisitor";
import VisitorForm from "./VisitorForm";

function VisitorChoice({
  icon: Icon,
  iconClass,
  title,
  hint,
  description,
  children,
}: {
  icon: LucideIcon;
  iconClass: string;
  title: string;
  hint: string;
  description: string;
  children: (close: () => void) => ReactNode;
}) {
  return (
    <SheetButton
      variant="outline"
      title={title}
      description={description}
      className="h-auto w-full justify-start gap-4 rounded-3xl bg-card p-4 text-left whitespace-normal sm:gap-5 sm:p-5"
      label={
        <>
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-2xl text-white sm:size-14",
              iconClass,
            )}
          >
            <Icon aria-hidden className="size-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold tracking-tight">
              {title}
            </span>
            <span className="mt-1 block font-normal text-muted-foreground">
              {hint}
            </span>
          </span>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary transition-colors group-hover/button:bg-primary group-hover/button:text-primary-foreground">
            <ArrowRight aria-hidden className="size-5" />
          </span>
        </>
      }
    >
      {children}
    </SheetButton>
  );
}

export default function AddVisitor() {
  const isReception = useDeskArea() === "reception";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader
        title="Add a visitor"
        description={`Who is at the ${isReception ? "desk" : "gate"}?`}
      />
      <div className="grid gap-3">
        <VisitorChoice
          icon={Users}
          iconClass="bg-chart-2"
          title="Parent"
          hint="A family the school knows. You need their mobile number."
          description="Find the family by the mobile number they gave the school."
        >
          {(close) => <ParentVisitor onSaved={close} />}
        </VisitorChoice>
        <VisitorChoice
          icon={Building2}
          iconClass="bg-chart-1"
          title="General visitor"
          hint="A meeting, a delivery, a contractor or anyone else."
          description={
            isReception
              ? "A walk-in now, or an appointment for later."
              : "A walk-in now, or an appointment for later. Reception approves the visitors you add."
          }
        >
          {(close) => <VisitorForm onSaved={close} />}
        </VisitorChoice>
        {isReception && (
          <VisitorChoice
            icon={School}
            iconClass="bg-chart-5"
            title="Admission enquiry"
            hint="A family asking about admission for their child."
            description="Their details go to the admissions team as a walk-in lead."
          >
            {(close) => <EnquiryForm onDone={close} />}
          </VisitorChoice>
        )}
      </div>
    </div>
  );
}
