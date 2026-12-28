"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Printer, UserPlus } from "lucide-react";
import PageHeader from "@/app/(main)/_components/PageHeader";
import SheetButton from "@/app/(main)/_components/SheetButton";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { FileSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { visitPassQueryFn } from "@/lib/api";
import type { VisitPassType } from "@/lib/types";
import { joinText } from "../../admission/_components/format";
import Section from "../../admission/_components/Section";
import ReceptionActions from "../../reception/_components/ReceptionActions";
import TimeChip from "../../reception/_components/TimeChip";
import WatchFlag from "../../reception/_components/WatchFlag";
import VisitorActions from "./VisitorActions";
import VisitorForm from "./VisitorForm";
import VisitStatus from "./VisitStatus";
import { formatPeople, formatVisitTime } from "./visit";

const LINK_CLASS =
  "w-fit font-semibold text-highlight underline-offset-4 outline-none hover:underline focus-visible:underline";

const FINISHED = ["checked_out", "no_show", "cancelled", "rejected"];

function PassCard({ visit }: { visit: VisitPassType }) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card text-center text-sm">
      <div className="bg-primary px-6 py-4 text-primary-foreground print:border-b print:bg-transparent print:text-foreground">
        <h2 className="text-xs font-semibold tracking-widest uppercase">
          Visit pass
        </h2>
        <p className="mt-1 opacity-80">
          {joinText(visit.gate_name, visit.campus_name)}
        </p>
      </div>
      <div className="flex flex-col items-center gap-2 p-6">
        {visit.photo && (
          <Image
            src={visit.photo}
            alt={`Photo of ${visit.name}`}
            width={96}
            height={96}
            unoptimized
            className="size-24 rounded-full object-cover"
          />
        )}
        <Image
          src={visit.qr}
          alt={`QR code for pass ${visit.pass_code}`}
          width={200}
          height={200}
          unoptimized
          className="rounded-lg bg-white p-2"
        />
        <p className="font-mono text-2xl font-bold tracking-widest">
          {visit.pass_code}
        </p>
        <p className="text-lg font-bold tracking-tight">{visit.name}</p>
        <p className="text-muted-foreground">
          {formatVisitTime(visit.expected_at)}
        </p>
        <VisitStatus visit={visit} />
        <Button
          variant="outline"
          className="mt-2 print:hidden"
          onClick={() => window.print()}
        >
          <Printer />
          Print the pass
        </Button>
      </div>
    </section>
  );
}

function VisitDetails({ visit }: { visit: VisitPassType }) {
  const isReception = useDeskArea() === "reception";
  const rows = [
    ["Purpose", visit.purpose_label],
    ["About", visit.child_name],
    ["Meeting with", visit.host_name || "No one in particular"],
    ["When", formatVisitTime(visit.expected_at)],
    ["Gate", visit.gate_name || "Any gate"],
    ["People", formatPeople(visit.party_size)],
    ["Mobile", visit.phone_number],
    ["Email", visit.email],
    ["Company", visit.company],
    [
      "ID seen",
      visit.id_type_label &&
        joinText(
          visit.id_type_label,
          visit.id_last4 && `ending ${visit.id_last4}`,
        ),
    ],
    ["Vehicle", visit.vehicle_number],
    ["Badge", visit.badge_number],
    ["Notes", visit.notes],
    ["Reason", visit.decision_note],
  ].filter(([, value]) => value);

  return (
    <Section
      title="The visit"
      action={isReception && <TimeChip visit={visit} />}
    >
      <WatchFlag reason={visit.watch} isFull />
      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        <VisitorActions visit={visit} />
        {isReception && <ReceptionActions visit={visit} canEdit />}
      </div>
      {visit.status === "checked_in" && visit.badge_number && (
        <p className="rounded-lg bg-warning/10 px-4 py-3 text-warning">
          Collect badge {visit.badge_number} when they leave.
        </p>
      )}
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {isReception && visit.id_document && (
        <a
          href={visit.id_document}
          target="_blank"
          rel="noopener"
          className={LINK_CLASS}
        >
          Open the ID copy
        </a>
      )}
      {isReception && FINISHED.includes(visit.status) && (
        <SheetButton
          variant="outline"
          className="w-fit"
          title="General visitor"
          description={`A new visit for ${visit.name}.`}
          label={
            <>
              <UserPlus />
              Add them again
            </>
          }
        >
          {(close) => <VisitorForm defaults={visit} onSaved={close} />}
        </SheetButton>
      )}
    </Section>
  );
}

function VisitTimeline({ visit }: { visit: VisitPassType }) {
  const events = [
    { label: visit.source_label, at: visit.created_at },
    { label: "Checked in", at: visit.checked_in_at },
    { label: "Host told", at: visit.host_alerted_at },
    { label: "Met the host", at: visit.met_at },
    { label: "Left", at: visit.checked_out_at },
  ];

  return (
    <Section title="What happened">
      <ol className="ml-1 flex flex-col gap-3 border-l pl-4">
        {events.map(
          ({ label, at }) =>
            at && (
              <li key={label} className="relative">
                <span
                  aria-hidden
                  className="absolute top-1.5 -left-5.25 size-2.5 rounded-full border-2 border-card bg-highlight"
                />
                {label}
                <p className="text-xs text-muted-foreground">
                  {formatVisitTime(at)}
                </p>
              </li>
            ),
        )}
      </ol>
    </Section>
  );
}

export default function VisitorPass() {
  const area = useDeskArea();
  const id = Number(useParams<{ id: string }>().id);
  const query = useQuery({
    queryKey: ["admissions", "desk", area, "pass", id],
    queryFn: () => visitPassQueryFn(area, id),
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={query.data?.name ?? "Visitor"}
        back={{ href: `/${area}/visitors`, label: "Visitors" }}
      />
      <QueryContent query={query} skeleton={<FileSkeleton />}>
        {(visit) => (
          <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <PassCard visit={visit} />
            <div className="flex min-w-0 flex-col gap-4 print:hidden">
              <VisitDetails visit={visit} />
              <VisitTimeline visit={visit} />
            </div>
          </div>
        )}
      </QueryContent>
    </div>
  );
}
