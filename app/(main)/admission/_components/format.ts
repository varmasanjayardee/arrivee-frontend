const DAY = 24 * 60 * 60 * 1000;

export const getPercent = (part: number, total: number) =>
  `${total ? Math.round((100 * part) / total) : 0}%`;

export const formatShare = (part: number, total: number) =>
  `${part} of ${total} (${getPercent(part, total)})`;

export const formatCount = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

export const formatDate = (
  value: string | Date,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
) =>
  new Date(
    typeof value === "string" && value.length === 10 ? `${value}T00:00` : value,
  ).toLocaleDateString("en-IN", options);

export const formatClock = (value: string) =>
  new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

export const formatDateTime = (value: string) =>
  `${formatDate(value, { day: "numeric", month: "short" })}, ${formatClock(value)}`;

export const getDaysSince = (value: string) =>
  Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / DAY));

export function formatAge(value: string) {
  const days = getDaysSince(value);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return days < 30 ? `${days} days ago` : `${Math.floor(days / 30)} mo ago`;
}

export const joinText = (...values: (string | null | undefined)[]) =>
  values.filter(Boolean).join(" · ");
