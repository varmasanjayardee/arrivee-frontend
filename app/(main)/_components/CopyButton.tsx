import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CopyButton({
  label,
  text,
}: {
  label: string;
  text: string;
}) {
  const [message, setMessage] = useState("");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Couldn't copy");
    }
    setTimeout(() => setMessage(""), 1500);
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
      {message === "Copied" ? <Check /> : <Copy />}
      <span aria-live="polite">{message || label}</span>
    </Button>
  );
}
