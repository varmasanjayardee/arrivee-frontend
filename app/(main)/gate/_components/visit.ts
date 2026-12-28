import type { DeskVisitType } from "@/lib/types";
import {
  formatClock,
  formatCount,
  formatDate,
  joinText,
} from "../../admission/_components/format";

// ponytail: one limit for every campus; make them campus settings if schools ask.
export const LONG_WAIT_MINUTES = 15;
export const LONG_STAY_MINUTES = 180;

export const formatVisitTime = (value: string) =>
  `${formatDate(value, { weekday: "short", day: "numeric", month: "short" })}, ${formatClock(value)}`;

export const formatMinutes = (minutes: number) =>
  minutes < 60
    ? `${minutes}m`
    : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

export const getMinutesSince = (value: string | null, now: number) =>
  value
    ? Math.max(0, Math.floor((now - new Date(value).getTime()) / 60000))
    : 0;

export const getVisitReason = (visit: DeskVisitType) =>
  joinText(
    visit.child_name ? `About ${visit.child_name}` : visit.purpose_label,
    visit.host_name && `meeting ${visit.host_name}`,
    visit.party_size > 1 ? formatPeople(visit.party_size) : "",
  );

export const formatPeople = (count: number) =>
  count === 1 ? "1 person" : `${count} people`;

export const formatVisits = (count: number) => formatCount(count, "visit");
