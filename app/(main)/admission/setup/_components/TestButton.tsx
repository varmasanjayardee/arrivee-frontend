import { useState, type ComponentProps, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Send } from "lucide-react";
import type { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function TestButton({
  noun,
  description,
  problem,
  schema,
  inputProps,
  mutationFn,
}: {
  noun: string;
  description: string;
  problem?: string;
  schema: z.ZodType<string>;
  inputProps: Pick<
    ComponentProps<typeof Input>,
    "type" | "autoComplete" | "placeholder" | "defaultValue"
  >;
  mutationFn: (to: string) => Promise<void>;
}) {
  const [toError, setToError] = useState<string>();
  const { mutate, reset, isPending, isSuccess, variables, error } = useMutation(
    { mutationFn },
  );

  function handleOpenChange() {
    reset();
    setToError(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const to = schema.safeParse(new FormData(event.currentTarget).get("to"));
    setToError(to.error?.issues[0].message);
    if (to.success) mutate(to.data);
  }

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Send />
        Send test
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send a test {noun}</DialogTitle>
          <DialogDescription>
            {description} Nothing is saved and no family gets it.
          </DialogDescription>
        </DialogHeader>
        <form id="test-message-form" noValidate onSubmit={handleSubmit}>
          <FormField id="test-message-to" label="Send to" error={toError}>
            <Input
              id="test-message-to"
              name="to"
              {...inputProps}
              aria-invalid={!!toError}
              aria-describedby="test-message-to-error"
            />
          </FormField>
        </form>
        {problem && (
          <p className="text-sm text-warning">
            Fix this {noun} first: {problem}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}
        <p role="status" className="text-sm text-success">
          {isSuccess && `Sent to ${variables}. It can take a minute to arrive.`}
        </p>
        <DialogFooter>
          <Button
            type="submit"
            form="test-message-form"
            disabled={!!problem || isPending}
          >
            {isPending ? "Sending..." : "Send test"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
