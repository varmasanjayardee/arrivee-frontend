import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  changePasswordMutationFn,
  requestPasswordCodeMutationFn,
  verifyPasswordCodeMutationFn,
} from "@/lib/api";

const passwordSchema = z
  .object({
    new_password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Z]/, "Add at least one capital letter")
      .regex(/\d/, "Add at least one number"),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "The two passwords don't match",
    path: ["confirm_password"],
  });

type FieldErrors = { new_password?: string[]; confirm_password?: string[] };

export default function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const request = useMutation({ mutationFn: requestPasswordCodeMutationFn });
  const verify = useMutation({ mutationFn: verifyPasswordCodeMutationFn });
  const change = useMutation({ mutationFn: changePasswordMutationFn });
  const isPending = request.isPending || verify.isPending || change.isPending;
  const error = change.error ?? verify.error ?? request.error;

  function handleCodeRequest() {
    setCode("");
    verify.reset();
    request.mutate();
  }

  function handleCodeSubmit(event: FormEvent) {
    event.preventDefault();
    verify.mutate(code);
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = passwordSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    change.mutate({ ...result.data, verification_token: verify.data ?? "" });
  }

  const errorMessage = error && (
    <p role="alert" className="text-sm text-destructive">
      {error.message}
    </p>
  );

  if (change.isSuccess) {
    return (
      <>
        <p role="status">
          Your password is changed. Use it the next time you sign in.
        </p>
        <Button onClick={onDone}>Done</Button>
      </>
    );
  }

  if (verify.data) {
    return (
      <form
        noValidate
        onSubmit={handlePasswordSubmit}
        className="flex flex-col gap-4"
      >
        <FormField
          id="new_password"
          label="New password"
          error={errors.new_password?.[0]}
        >
          <Input
            id="new_password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            autoFocus
            aria-invalid={!!errors.new_password}
            aria-describedby="new_password-error"
          />
        </FormField>
        <FormField
          id="confirm_password"
          label="Type it again"
          error={errors.confirm_password?.[0]}
        >
          <Input
            id="confirm_password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirm_password}
            aria-describedby="confirm_password-error"
          />
        </FormField>
        {errorMessage}
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Change password"}
        </Button>
      </form>
    );
  }

  if (request.data) {
    return (
      <form onSubmit={handleCodeSubmit} className="flex flex-col gap-4">
        <FormField id="code" label={`Enter the code sent to ${request.data}`}>
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
          />
        </FormField>
        {errorMessage}
        <Button type="submit" disabled={isPending || code.length !== 6}>
          {verify.isPending ? "Checking..." : "Continue"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={isPending}
          onClick={handleCodeRequest}
        >
          Send a new code
        </Button>
      </form>
    );
  }

  return (
    <>
      <p className="text-muted-foreground">
        We&apos;ll email a 6-digit code to the address you sign in with.
      </p>
      {errorMessage}
      <Button disabled={isPending} onClick={handleCodeRequest}>
        {isPending ? "Sending..." : "Email me a code"}
      </Button>
    </>
  );
}
