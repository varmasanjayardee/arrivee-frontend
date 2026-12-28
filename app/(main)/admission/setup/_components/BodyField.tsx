import { useRef, type ReactNode } from "react";
import FormField from "@/app/(main)/_components/FormField";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { SuggestionType } from "@/lib/types";
import { PLACEHOLDERS } from "./message";
import SuggestButton, { type SuggestContext } from "./SuggestButton";

// The message, with the family's details to insert where the cursor is.
export default function BodyField({
  id,
  value,
  error,
  readOnly,
  context,
  onChange,
  onUse,
  children,
}: {
  id: string;
  value: string;
  error?: string;
  readOnly?: boolean;
  context: SuggestContext;
  onChange: (value: string) => void;
  onUse: (suggestion: SuggestionType) => void;
  children: ReactNode;
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  function insertPlaceholder(name: string) {
    const input = inputRef.current;
    if (!input) return;
    input.setRangeText(
      `{${name}}`,
      input.selectionStart,
      input.selectionEnd,
      "end",
    );
    onChange(input.value);
    input.focus();
  }

  return (
    <>
      <FormField id={id} label="Message" error={error}>
        <div className="relative">
          <Textarea
            ref={inputRef}
            id={id}
            value={value}
            readOnly={readOnly}
            aria-invalid={!!error}
            aria-describedby={`${id}-error`}
            className="min-h-40 pr-11 read-only:bg-muted"
            onChange={(event) => onChange(event.target.value)}
          />
          {!readOnly && (
            <div className="absolute top-1.5 right-1.5">
              <SuggestButton context={context} body={value} onUse={onUse} />
            </div>
          )}
        </div>
      </FormField>
      <p className="text-muted-foreground">{children}</p>
      {!readOnly && (
        <div
          role="group"
          aria-label="Insert a detail in the message"
          className="flex flex-wrap gap-1.5"
        >
          {Object.keys(PLACEHOLDERS).map((name) => (
            <Button
              key={name}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => insertPlaceholder(name)}
            >
              {`{${name}}`}
            </Button>
          ))}
        </div>
      )}
    </>
  );
}
