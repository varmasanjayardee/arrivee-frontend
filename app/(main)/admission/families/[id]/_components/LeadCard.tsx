import type { ComponentProps } from "react";
import Link from "next/link";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/auth-provider";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useCampusHref } from "@/hooks/use-campus";
import { reopenLeadMutationFn, takeLeadMutationFn } from "@/lib/api";
import type { FamilyType, LeadFamilyType } from "@/lib/types";
import {
  LeadPoints,
  LeadStatusBadge,
  NextCall,
} from "../../../_components/LeadStatus";
import { formatAge } from "../../../_components/format";
import { getFamilyName } from "../../../leads/_components/options";
import { SHEETS } from "../../../leads/_components/sheets";

const MISSED_CALLS_LIMIT = 3;

function LeadSheetButton({
  sheet,
  family,
  label,
  ...props
}: Pick<ComponentProps<typeof Button>, "variant" | "disabled"> & {
  sheet: keyof typeof SHEETS;
  family: LeadFamilyType;
  label?: string;
}) {
  const { title, Form } = SHEETS[sheet];

  return (
    <SheetButton
      title={title}
      description={getFamilyName(family)}
      label={label ?? title}
      {...props}
    >
      {(close) => <Form families={[family]} onSaved={close} />}
    </SheetButton>
  );
}

export default function LeadCard({
  family,
  lead,
}: {
  family: LeadFamilyType;
  lead: FamilyType["lead"];
}) {
  const { data: auth } = useAuthContext();
  const getHref = useCampusHref();
  const reopen = useAdmissionMutation(() => reopenLeadMutationFn(family.id));
  const take = useAdmissionMutation(() => takeLeadMutationFn(family.id));

  const isAdmin = auth?.user.desk === "admin";
  const isDropped = lead.status === "dropped";
  const isJoined = lead.status === "joined";
  const isOpen = !isDropped && !isJoined;
  const isLocked = !lead.can_work;
  const error = reopen.error ?? take.error;

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-6 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="card-label">Lead</h2>
        <LeadPoints lead={lead} />
        <LeadStatusBadge lead={lead} />
        <div className="ml-auto flex flex-wrap gap-2">
          {isDropped && (
            <Button
              variant="outline"
              disabled={isLocked || reopen.isPending}
              onClick={() => reopen.mutate()}
            >
              Reopen the lead
            </Button>
          )}
          {!isAdmin && !isJoined && !lead.counsellor && (
            <Button
              variant="outline"
              disabled={take.isPending}
              onClick={() => take.mutate()}
            >
              Take this lead
            </Button>
          )}
          {isOpen && (
            <>
              <LeadSheetButton
                sheet="call"
                family={family}
                disabled={isLocked}
              />
              <LeadSheetButton
                sheet="later"
                family={family}
                variant="outline"
                disabled={isLocked}
              />
              <LeadSheetButton
                sheet="drop"
                family={family}
                variant="ghost"
                disabled={isLocked}
              />
            </>
          )}
          {isAdmin && !isJoined && (
            <LeadSheetButton
              sheet="assign"
              family={family}
              variant="outline"
              label={lead.counsellor ? "Reassign" : "Assign"}
            />
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      {isLocked && !isJoined && (
        <p className="text-muted-foreground">
          View only: this is {lead.counsellor_name}&apos;s lead. Ask your admin
          to reassign it to you.
        </p>
      )}
      {lead.missed_calls >= MISSED_CALLS_LIMIT &&
        ["new", "trying"].includes(lead.status) && (
          <p className="text-warning">
            {lead.missed_calls} calls with no answer. Set it aside for later, or
            drop it as Unreachable.
          </p>
        )}
      {lead.same_phone.length > 0 && (
        <p className="flex flex-wrap gap-x-2 text-warning">
          Same phone number, maybe the same family:
          {lead.same_phone.map(({ id, name }) => (
            <Link
              key={id}
              href={getHref(`/admission/families/${id}`)}
              className="font-semibold underline underline-offset-4"
            >
              {name}
            </Link>
          ))}
        </p>
      )}
      <div className="grid gap-6 border-t pt-4 md:grid-cols-3">
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              Counsellor
            </dt>
            <dd>{lead.counsellor_name || "Unassigned"}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">
              Next call
            </dt>
            <dd>
              <NextCall lead={lead} />
            </dd>
          </div>
          {lead.drop_reason && (
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">
                Dropped because
              </dt>
              <dd>{lead.drop_reason}</dd>
            </div>
          )}
        </dl>
        <div>
          <h3 className="text-[0.9375rem] font-bold">
            Why {lead.points} points
          </h3>
          <ul className="mt-1 flex flex-col gap-1">
            {lead.breakdown.map(({ label, points }) => (
              <li key={label} className="flex justify-between gap-4">
                <span className="text-muted-foreground">{label}</span>
                <span className="tabular-nums">
                  {points > 0 ? `+${points}` : points}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-[0.9375rem] font-bold">Calls</h3>
          {lead.calls.length === 0 && (
            <p className="mt-1 text-muted-foreground">Not called yet</p>
          )}
          <ul className="mt-1 flex max-h-48 flex-col gap-2 overflow-y-auto">
            {lead.calls.map((call) => (
              <li key={call.id}>
                <span className="font-semibold">{call.label}</span>{" "}
                <span className="text-xs text-muted-foreground">
                  {formatAge(call.at)}, {call.by}
                </span>
                <span className="block text-muted-foreground">{call.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
