import type { CampusReportType } from "@/lib/types";
import { formatDate } from "../../_components/format";
import { formatRupees } from "../../setup/fees/_components/fees";

export type TypedLines = Record<string, string>;

export const TYPED_LINES = [
  { name: "meetings", label: "Parent meetings" },
  { name: "calls", label: "Calls made" },
  { name: "emails", label: "Emails sent" },
  { name: "other", label: "Anything else" },
];

const NIL = "Nil";

const formatDays = (dates: string[]) =>
  dates
    .map((date) => formatDate(date, { day: "numeric", month: "short" }))
    .join(", ");

const joinParts = (...parts: (string | false)[]) =>
  parts.filter(Boolean).join(", ");

export const formatNewAdmissions = (report: CampusReportType) =>
  String(report.new_admissions).padStart(2, "0");

export function getSystemLines(report: CampusReportType) {
  const { enquiry, form_sold, tour, admission, pending } = report;
  const pendingTotal = pending.reduce((total, { n }) => total + n, 0);
  const pendingList = pending.map(({ label, n }) => `${label} ${n}`).join(", ");
  const today = (count: number) => `${count || NIL} today`;

  return [
    {
      label: "Enquiry",
      value: joinParts(today(enquiry.today), `${enquiry.total} total`),
    },
    {
      label: "Form sold",
      value: form_sold.total
        ? joinParts(
            `${form_sold.total} total`,
            form_sold.today > 0 && today(form_sold.today),
          )
        : NIL,
    },
    {
      label: "Campus visit",
      value: joinParts(
        today(tour.today),
        `${tour.done} done`,
        tour.booked > 0 &&
          `${tour.booked} booked (${formatDays(tour.booked_dates)})`,
      ),
    },
    {
      label: "Offer",
      value: report.offers_open ? `${report.offers_open} open` : NIL,
    },
    {
      label: "Admission",
      value: `${admission.done || NIL}${admission.fee_pending ? ` (${admission.fee_pending} accepted, fee pending)` : ""}`,
    },
    {
      label: "Withdrawal",
      value: report.withdrawn_today ? today(report.withdrawn_today) : NIL,
    },
    {
      label: "Pending with school",
      value: pendingTotal ? `${pendingTotal} (${pendingList})` : NIL,
    },
    {
      label: "Fees received",
      value: formatRupees(Number(report.fees_received)),
    },
  ];
}

export function getWhatsAppText(
  report: CampusReportType,
  title: string,
  typed: TypedLines,
) {
  const lines = [
    ...getSystemLines(report),
    ...TYPED_LINES.map(({ name, label }) => ({
      label,
      value: typed[name]?.trim() || NIL,
    })),
  ];
  return [
    title,
    "",
    report.name,
    "",
    `NEW ADMISSIONS # ${formatNewAdmissions(report)}`,
    "",
    ...lines.map(({ label, value }, index) => `${index + 1}. ${label} - ${value}`),
  ].join("\n");
}

const getStorageKey = (campusId: number, date: string) =>
  `arrivee-daily-report-${date}-${campusId}`;

export function loadTypedLines(campusId: number, date: string): TypedLines {
  try {
    return JSON.parse(
      localStorage.getItem(getStorageKey(campusId, date)) ?? "{}",
    );
  } catch {
    return {};
  }
}

export function saveTypedLines(
  campusId: number,
  date: string,
  typed: TypedLines,
) {
  try {
    localStorage.setItem(getStorageKey(campusId, date), JSON.stringify(typed));
  } catch {
    // Storage is off or full: the lines stay on screen until the page closes.
  }
}
