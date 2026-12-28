import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function FigureInput({
  id,
  label,
  value,
  max,
  isInvalid,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  max: number;
  isInvalid: boolean;
  onChange: (value: string) => void;
}) {
  const count = Number(value);

  return (
    <div className="flex min-w-0 flex-col justify-between gap-1.5 rounded-xl border bg-card px-3 py-2.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold text-muted-foreground"
      >
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`One fewer, ${label}`}
          onClick={() => onChange(String(Math.max(0, count - 1)))}
        >
          <Minus />
        </Button>
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="(0)"
          value={value}
          onChange={(event) =>
            onChange(event.target.value.replace(/\D/g, "").slice(0, 3))
          }
          aria-invalid={isInvalid}
          className="rounded-lg px-1 text-center text-xl font-bold tabular-nums md:text-xl"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`One more, ${label}`}
          onClick={() => onChange(String(Math.min(max, count + 1)))}
        >
          <Plus />
        </Button>
      </div>
    </div>
  );
}
