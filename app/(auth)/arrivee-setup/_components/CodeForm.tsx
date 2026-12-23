import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
import { Button } from "@/components/ui/button";
import { sendSetupCodeMutationFn, verifySetupCodeMutationFn } from "@/lib/api";
import { cn } from "@/lib/utils";
import AuthHeading from "../../_components/AuthHeading";
import { GroupError } from "../../_components/InputGroup";
import SubmitButton from "../../_components/SubmitButton";

const CODE_LENGTH = 6;
// The backend sends one code a minute to each email.
const RESEND_SECONDS = 60;

export default function CodeForm({
  email,
  onChangeEmail,
  onVerified,
}: {
  email: string;
  onChangeEmail: () => void;
  onVerified: (setupToken: string) => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string>();
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const verify = useMutation({
    mutationFn: verifySetupCodeMutationFn,
    onSuccess: (result) => {
      if (result.status === "verified") onVerified(result.setup_token);
      // This school is already set up, so the backend signed them in.
      else router.replace("/home");
    },
  });
  const resend = useMutation({
    mutationFn: sendSetupCodeMutationFn,
    onSuccess: () => {
      clearErrors();
      setSecondsLeft(RESEND_SECONDS);
    },
  });
  const isBusy = verify.isPending || verify.isSuccess;
  const error = codeError ?? resend.error?.message ?? verify.error?.message;

  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  function clearErrors() {
    setCodeError(undefined);
    verify.reset();
  }

  function handleChange(value: string) {
    setCode(value);
    clearErrors();
    resend.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length < CODE_LENGTH) {
      setCodeError(`Enter all ${CODE_LENGTH} digits of the code`);
      return;
    }
    verify.mutate({ email, code });
  }

  function getResendLabel() {
    if (resend.isPending) return "Sending…";
    if (secondsLeft === 0) return "Resend code";
    return `Resend in ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;
  }

  return (
    <>
      <AuthHeading title="Enter your code">
        We sent a {CODE_LENGTH}-digit code to{" "}
        <span className="font-semibold break-words text-foreground">
          {email}
        </span>
        .
      </AuthHeading>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-7 flex flex-col text-sm"
      >
        <OTPInput
          aria-label={`${CODE_LENGTH}-digit code`}
          maxLength={CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          value={code}
          onChange={handleChange}
          onComplete={(value: string) => verify.mutate({ email, code: value })}
          autoFocus
          disabled={isBusy}
          aria-invalid={!!error}
          aria-describedby="code-error"
          containerClassName="flex justify-between gap-1 has-disabled:opacity-60 sm:gap-2"
          // Room for password manager badges would overflow small phones.
          pushPasswordManagerStrategy="none"
          render={({ slots }) =>
            slots.map(({ char, isActive, hasFakeCaret }, index) => (
              <div
                key={index}
                className={cn(
                  "flex aspect-square max-w-14 min-w-11 flex-1 items-center justify-center rounded-2xl border-[1.5px] text-2xl font-semibold transition-colors",
                  isActive && "border-ring",
                  error && "border-destructive",
                )}
              >
                {char}
                {hasFakeCaret && (
                  <span className="h-6 w-0.5 bg-foreground motion-safe:animate-pulse" />
                )}
              </div>
            ))
          }
        />
        <GroupError id="code-error">{error}</GroupError>
        <SubmitButton
          label="Verify"
          pendingLabel="Verifying…"
          isPending={isBusy}
        />
        <p className="mt-4 flex flex-wrap items-center justify-center text-muted-foreground">
          Didn&apos;t get it?
          <Button
            type="button"
            variant="link"
            disabled={secondsLeft > 0 || resend.isPending}
            onClick={() => resend.mutate(email)}
            className="px-2 text-foreground tabular-nums"
          >
            {getResendLabel()}
          </Button>
        </p>
        <Button
          type="button"
          variant="link"
          onClick={onChangeEmail}
          className="self-center text-foreground"
        >
          Use a different email
        </Button>
      </form>
    </>
  );
}
