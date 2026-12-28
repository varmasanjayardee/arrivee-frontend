import { useState, type ChangeEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_MB = 10;

export default function FeePolicyInput({
  fileUrl,
  onChange,
}: {
  fileUrl: string;
  onChange: (file: File | "") => void;
}) {
  const [file, setFile] = useState({ name: "Current PDF", url: fileUrl });
  const [error, setError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    if (chosen.type !== "application/pdf") {
      setError("Choose a PDF");
      return;
    }
    if (chosen.size > MAX_MB * 1024 * 1024) {
      setError(`Choose a PDF of ${MAX_MB} MB or less`);
      return;
    }
    setError("");
    setFile({ name: chosen.name, url: URL.createObjectURL(chosen) });
    onChange(chosen);
  }

  function handleRemove() {
    setError("");
    setFile({ name: "", url: "" });
    onChange("");
  }

  return (
    <div className="relative flex flex-col gap-2">
      <p className="font-semibold">Fee policy (optional)</p>
      {file.url && (
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          className="w-fit max-w-full truncate underline underline-offset-4"
        >
          {file.name}
        </a>
      )}
      <div className="flex items-center gap-2">
        <input
          id="fee_policy"
          type="file"
          className="peer sr-only"
          accept="application/pdf"
          aria-invalid={!!error}
          aria-describedby="fee_policy-hint fee_policy-error"
          onChange={handleChange}
        />
        <label
          htmlFor="fee_policy"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "cursor-pointer peer-focus-visible:border-ring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
          )}
        >
          {file.url ? "Change PDF" : "Choose PDF"}
          <span className="sr-only"> for the fee policy</span>
        </label>
        {file.url && (
          <Button type="button" variant="ghost" onClick={handleRemove}>
            Remove
          </Button>
        )}
      </div>
      <p id="fee_policy-hint" className="text-muted-foreground">
        PDF, up to {MAX_MB} MB. Families can open it before they pay.
      </p>
      <p id="fee_policy-error" className="text-destructive">
        {error}
      </p>
    </div>
  );
}
