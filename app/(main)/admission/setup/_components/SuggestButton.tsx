import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import FormField from "@/app/(main)/_components/FormField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { suggestMessageMutationFn } from "@/lib/api";
import type { SuggestInput, SuggestionType } from "@/lib/types";

export type SuggestContext = Omit<SuggestInput, "body" | "ask">;

export default function SuggestButton({
  context,
  body,
  onUse,
}: {
  context: SuggestContext;
  body: string;
  onUse: (suggestion: SuggestionType) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, isPending, data, error } = useMutation({
    mutationFn: suggestMessageMutationFn,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // The dialog sits inside the message's own form.
    event.stopPropagation();
    const ask = String(new FormData(event.currentTarget).get("ask")).trim();
    mutate({ ...context, body, ask });
  }

  function handleUse(suggestion: SuggestionType) {
    onUse(suggestion);
    setIsOpen(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Write with AI"
            title="Write with AI"
          />
        }
      >
        <Sparkles />
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Write with AI</DialogTitle>
          <DialogDescription>
            It writes for this step and builds on your text. Using a suggestion
            replaces what you have; nothing is saved until you save.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <FormField id="suggest-ask" label="What should it say? (optional)">
            <Input
              id="suggest-ask"
              name="ask"
              autoComplete="off"
              maxLength={500}
              placeholder="Make it shorter and friendlier"
            />
          </FormField>
          <Button type="submit" className="self-end" disabled={isPending}>
            <Sparkles />
            {isPending ? "Writing..." : data ? "Suggest again" : "Suggest"}
          </Button>
        </form>
        {error && !isPending && (
          <p role="alert" className="text-destructive">
            {error.message}
          </p>
        )}
        <div aria-live="polite" aria-busy={isPending}>
          {isPending ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((key) => (
                <Skeleton key={key} className="h-28 rounded-xl" />
              ))}
            </div>
          ) : (
            data && (
              <ul className="flex flex-col gap-3">
                {data.map((suggestion, index) => (
                  <li
                    key={index}
                    className="flex flex-col gap-2 rounded-xl border p-3"
                  >
                    {suggestion.subject && (
                      <p className="font-semibold">{suggestion.subject}</p>
                    )}
                    <p className="whitespace-pre-wrap wrap-anywhere">
                      {suggestion.body}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="self-end"
                      aria-label={`Use suggestion ${index + 1}`}
                      onClick={() => handleUse(suggestion)}
                    >
                      Use this
                    </Button>
                  </li>
                ))}
              </ul>
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
