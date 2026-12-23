import { Badge } from "@/components/ui/badge";

const STATUSES: Record<
  string,
  { label: string; variant: "success" | "warning" | "destructive" }
> = {
  success: { label: "Paid", variant: "success" },
  pending: { label: "To check", variant: "warning" },
  failed: { label: "Not accepted", variant: "destructive" },
};

export default function PaymentStatus({ status }: { status: string }) {
  const { label, variant } = STATUSES[status] ?? {
    label: status.replaceAll("_", " "),
    variant: "secondary",
  };

  return (
    <Badge variant={variant} className="inline-block first-letter:uppercase">
      {label}
    </Badge>
  );
}
