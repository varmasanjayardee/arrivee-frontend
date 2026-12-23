import type { VisitSlotType } from "@/lib/types";

export function formatDay(date: string) {
  return new Date(`${date}T00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(time: string, addMinutes = 0) {
  const date = new Date(`2000-01-01T${time}`);
  date.setMinutes(date.getMinutes() + addMinutes);
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function getSlotName(slot: VisitSlotType) {
  return `${formatDay(slot.date)}, ${formatTime(slot.start_time)}`;
}
