import { useState } from "react";
import CopyButton from "@/app/(main)/_components/CopyButton";
import { Input } from "@/components/ui/input";
import type { CampusReportType } from "@/lib/types";
import { cn } from "@/lib/utils";
import Section from "../../_components/Section";
import {
  TYPED_LINES,
  formatNewAdmissions,
  getSystemLines,
  getWhatsAppText,
  loadTypedLines,
  saveTypedLines,
} from "./report";

export default function CampusReport({
  report,
  date,
  isEditable,
}: {
  report: CampusReportType;
  date: string;
  isEditable: boolean;
}) {
  const [typed, setTyped] = useState(() =>
    loadTypedLines(report.campus_id, date),
  );
  const title = `DR ${date.split("-").reverse().join("-")}`;
  const text = getWhatsAppText(report, title, typed);
  const systemLines = getSystemLines(report);

  function handleType(name: string, value: string) {
    const next = { ...typed, [name]: value };
    setTyped(next);
    saveTypedLines(report.campus_id, date, next);
  }

  return (
    <>
      <Section
        title={title}
        description={report.name}
        action={<CopyButton label="Copy for WhatsApp" text={text} />}
      >
        <p className="flex items-center justify-between rounded-lg bg-secondary px-4 py-3">
          New admissions
          <span className="text-lg font-bold tracking-tight tabular-nums">
            {formatNewAdmissions(report)}
          </span>
        </p>
        <ol className="divide-y">
          {systemLines.map(({ label, value }, index) => (
            <li key={label} className="flex justify-between gap-4 py-3">
              <span className="shrink-0 text-muted-foreground">
                {index + 1}. {label}
              </span>
              <span
                className={cn(
                  "text-right font-semibold",
                  value === "Nil" && "text-muted-foreground",
                )}
              >
                {value}
              </span>
            </li>
          ))}
          {TYPED_LINES.map(({ name, label }, index) => (
            <li
              key={name}
              className="flex items-center justify-between gap-4 py-2"
            >
              <label
                htmlFor={isEditable ? name : undefined}
                className="shrink-0 text-muted-foreground"
              >
                {systemLines.length + index + 1}. {label}
              </label>
              {isEditable ? (
                <Input
                  id={name}
                  autoComplete="off"
                  placeholder="Type here"
                  value={typed[name] ?? ""}
                  onChange={(event) => handleType(name, event.target.value)}
                  className="max-w-60"
                />
              ) : (
                <span className="py-1 text-right text-muted-foreground">
                  {typed[name]?.trim() || "Typed by the counsellor"}
                </span>
              )}
            </li>
          ))}
        </ol>
      </Section>
      {isEditable && (
        <Section title="WhatsApp text">
          <pre className="rounded-lg bg-secondary p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {text}
          </pre>
        </Section>
      )}
    </>
  );
}
