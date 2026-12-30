import { useEffect, useEffectEvent, useState } from "react";
import Link from "next/link";
import FormSheetContent from "@/app/(main)/_components/FormSheetContent";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useCampusHref } from "@/hooks/use-campus";
import { callLeadMutationFn } from "@/lib/api";
import type { LeadFamilyType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LeadHeat } from "../../_components/LeadStatus";
import {
  formatAge,
  formatCount,
  formatDate,
  formatDateTime,
} from "../../_components/format";
import { CHANNELS, getFamilyName } from "./options";
import { SHEETS } from "./sheets";

type OpenSheet = { sheet: "call" | "later" | "drop"; preset?: string };

// One press saves an outcome; the others ask for a day or a reason first.
const QUICK: ({ label: string } & ({ outcome: string } | OpenSheet))[] = [
  { label: "No answer", outcome: "no_answer" },
  { label: "Call back later", sheet: "call", preset: "callback" },
  { label: "Interested", outcome: "interested" },
  { label: "Wants a visit", outcome: "visit" },
  { label: "Later intake", sheet: "later" },
  { label: "Not interested", sheet: "drop", preset: "not_interested" },
];

const TASKS: Record<string, string> = {
  no_answer: "Try again",
  callback: "Call back as they asked",
  interested: "Follow up",
  visit: "Help them book a visit",
  question: "Follow up on their question",
  wrong_number: "Find the right number",
};

function getTask({ lead, last_call }: LeadFamilyType) {
  const task =
    lead.status === "later"
      ? "Look again"
      : last_call
        ? TASKS[last_call.outcome]
        : "First call";
  if (!lead.next_call_at) return task;
  const at = formatDateTime(lead.next_call_at);
  return `${task} · ${lead.overdue ? "overdue since" : "due"} ${at}`;
}

function getStory({
  channel,
  created_at,
  grade_name,
  campus_name,
  last_call,
  lead,
}: LeadFamilyType) {
  const via = CHANNELS.find(({ value }) => value === channel)?.via;
  const enquired = [
    `Enquired ${formatAge(created_at).toLowerCase()}`,
    via && ` through ${via}`,
    grade_name && `, for ${grade_name}`,
    campus_name && ` at ${campus_name}`,
  ]
    .filter(Boolean)
    .join("");
  if (!last_call) return `${enquired}. Not called yet.`;
  const missed =
    lead.missed_calls > 1
      ? ` (${formatCount(lead.missed_calls, "missed call")})`
      : "";
  return `${enquired}. Last call on ${formatDate(last_call.at, { day: "numeric", month: "short" })}: ${last_call.label.toLowerCase()}${missed}.`;
}

export default function CallCard({
  family,
  onSkip,
  onSaved,
}: {
  family: LeadFamilyType;
  onSkip: () => void;
  onSaved: () => void;
}) {
  const getHref = useCampusHref();
  const [{ sheet, preset }, setSheet] = useState<OpenSheet>({ sheet: "call" });
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, isPending, error } = useAdmissionMutation(
    (outcome: string) =>
      callLeadMutationFn(family.id, { outcome, next_call_at: null, note: "" }),
    onSaved,
  );
  const { lead } = family;
  const name = getFamilyName(family);
  const { title, Form } = SHEETS[sheet];

  function openSheet(next: OpenSheet) {
    setSheet(next);
    setIsOpen(true);
  }

  function choose(quick: (typeof QUICK)[number]) {
    if ("outcome" in quick) mutate(quick.outcome);
    else openSheet(quick);
  }

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    const quick = /^[1-6]$/.test(event.key) && QUICK[Number(event.key) - 1];
    if (
      !quick ||
      isPending ||
      event.repeat ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      (event.target as Element).closest("input, textarea, select") ||
      document.querySelector("[role=dialog], [role=menu], [role=listbox]")
    ) {
      return;
    }
    event.preventDefault();
    choose(quick);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <section className="rounded-3xl border bg-card p-5 sm:p-7">
      <p
        className={cn(
          "text-xs font-bold tracking-[0.08em] uppercase",
          lead.overdue ? "text-destructive" : "text-highlight",
        )}
      >
        {getTask(family)}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <UserAvatar
          name={name}
          photoUrl={null}
          className="size-14 bg-primary text-base text-primary-foreground"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold tracking-tight wrap-anywhere md:text-3xl">
            {name}
          </h2>
          <p className="mt-1 flex flex-wrap gap-x-1.5 text-sm text-muted-foreground">
            {family.grade_name && <span>{family.grade_name} ·</span>}
            <span>{family.campus_name || "No campus chosen"} ·</span>
            {family.phone ? (
              <a
                href={`tel:${family.phone}`}
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                {family.phone}
              </a>
            ) : (
              <span>No mobile number</span>
            )}
          </p>
        </div>
        <LeadHeat lead={lead} />
      </div>
      <p className="mt-4 max-w-[62ch] text-base">{getStory(family)}</p>
      <h3 className="card-label mt-6">What happened?</h3>
      <div className="mt-3 grid grid-cols-2 gap-2.5 md:grid-cols-3">
        {QUICK.map((quick, index) => (
          <button
            key={quick.label}
            type="button"
            disabled={isPending}
            onClick={() => choose(quick)}
            className="relative min-h-14 rounded-2xl bg-secondary px-3 md:px-10 text-[0.9375rem] font-semibold transition-colors outline-none hover:bg-highlight-soft focus-visible:underline disabled:opacity-50"
          >
            <kbd className="absolute top-1/2 left-3 hidden size-5 -translate-y-1/2 place-items-center rounded-[0.375rem] border bg-card font-sans text-xs font-bold text-muted-foreground md:grid">
              {index + 1}
            </kbd>
            {quick.label}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error.message}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
        <Button variant="link" className="px-0" onClick={onSkip}>
          Skip for now
        </Button>
        <Link
          href={getHref(`/admission/families/${family.id}`)}
          className="flex h-9 items-center text-sm font-semibold text-highlight underline-offset-4 hover:underline"
        >
          Open the lead
        </Link>
        <Button
          variant="link"
          className="px-0"
          onClick={() => openSheet({ sheet: "call" })}
        >
          More outcomes
        </Button>
        <Button
          variant="link"
          className="px-0"
          onClick={() => openSheet({ sheet: "drop" })}
        >
          Drop the lead
        </Button>
      </div>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <FormSheetContent title={title} description={name}>
          <Form
            families={[family]}
            preset={preset}
            onSaved={() => {
              setIsOpen(false);
              onSaved();
            }}
          />
        </FormSheetContent>
      </Sheet>
    </section>
  );
}
