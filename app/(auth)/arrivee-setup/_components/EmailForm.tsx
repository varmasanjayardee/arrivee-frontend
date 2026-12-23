import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { sendSetupCodeMutationFn } from "@/lib/api";
import AuthHeading from "../../_components/AuthHeading";
import BackLink from "../../_components/BackLink";
import {
  GroupError,
  GroupInput,
  InputGroup,
} from "../../_components/InputGroup";
import SubmitButton from "../../_components/SubmitButton";
import { emailSchema } from "../../_components/schema";

export default function EmailForm({
  onSent,
}: {
  onSent: (email: string) => void;
}) {
  const [emailError, setEmailError] = useState<string>();
  const { mutate, reset, isPending, error } = useMutation({
    mutationFn: sendSetupCodeMutationFn,
    onSuccess: (_, email) => onSent(email),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setEmailError(result.error.issues[0].message);
      return;
    }
    mutate(result.data);
  }

  function clearErrors() {
    setEmailError(undefined);
    reset();
  }

  return (
    <>
      <BackLink href="/login" />
      <AuthHeading title="Set up your school">
        Enter your work email. We&apos;ll send a code to confirm it&apos;s you.
      </AuthHeading>
      <form
        noValidate
        onSubmit={handleSubmit}
        onChange={clearErrors}
        className="mt-7 flex flex-col"
      >
        <InputGroup>
          <GroupInput
            label="Work email"
            name="email"
            type="email"
            autoComplete="username"
            autoFocus
            disabled={isPending}
            aria-invalid={!!emailError}
            aria-describedby="email-error"
          />
        </InputGroup>
        <GroupError id="email-error">{emailError ?? error?.message}</GroupError>
        <SubmitButton
          label="Send code"
          pendingLabel="Sending code…"
          isPending={isPending}
        />
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already set up?{" "}
          <Link
            href="/login"
            className="font-semibold text-foreground hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </>
  );
}
