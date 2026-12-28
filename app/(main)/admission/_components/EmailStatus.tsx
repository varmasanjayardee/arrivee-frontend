import { Badge } from "@/components/ui/badge";
import type { EmailType } from "@/lib/types";
import { formatDateTime } from "./format";

const MAX_ATTEMPTS = 6;

export const MESSAGE_CHANNELS = [
  { value: "emails", label: "Emails" },
  { value: "whatsapp", label: "WhatsApp" },
];

export const EMAIL_STATUSES = [
  { value: "sent", label: "Sent", variant: "success" },
  { value: "failed", label: "Failed", variant: "destructive" },
  { value: "queued", label: "Waiting to send", variant: "secondary" },
  { value: "cancelled", label: "Not sent", variant: "outline" },
] as const;

const isRetrying = ({ status, attempts }: EmailType) =>
  status === "failed" && attempts < MAX_ATTEMPTS;

export function getEmailTime(email: EmailType) {
  if (email.sent_at) return formatDateTime(email.sent_at);
  if (email.status === "queued") return `Due ${formatDateTime(email.send_at)}`;
  if (isRetrying(email)) return `Next try ${formatDateTime(email.send_at)}`;
  return formatDateTime(email.updated_at);
}

export default function EmailStatus({ email }: { email: EmailType }) {
  return (
    <Badge
      variant={
        EMAIL_STATUSES.find(({ value }) => value === email.status)?.variant
      }
    >
      {isRetrying(email) ? "Failed, trying again" : email.status_label}
    </Badge>
  );
}
