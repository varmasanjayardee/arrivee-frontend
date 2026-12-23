import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { loginMutationFn } from "@/lib/api";
import {
  GroupError,
  GroupInput,
  InputGroup,
} from "../../_components/InputGroup";
import SubmitButton from "../../_components/SubmitButton";
import { emailSchema } from "../../_components/schema";

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

type FieldErrors = { email?: string[]; password?: string[] };

export default function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const { mutate, reset, isPending, isSuccess, error } = useMutation({
    mutationFn: loginMutationFn,
    onSuccess: () => router.replace("/home"),
  });
  const isBusy = isPending || isSuccess;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = loginSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    mutate(result.data);
  }

  function clearErrors() {
    setErrors({});
    reset();
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      onChange={clearErrors}
      className="mt-7 flex flex-col"
    >
      <InputGroup>
        <GroupInput
          label="Email address"
          name="email"
          type="email"
          autoComplete="username"
          autoFocus
          disabled={isBusy}
          aria-invalid={!!errors.email}
          aria-describedby="login-error"
        />
        <GroupInput
          label="Password"
          id="password"
          name="password"
          type={isPasswordShown ? "text" : "password"}
          autoComplete="current-password"
          disabled={isBusy}
          aria-invalid={!!errors.password}
          aria-describedby="login-error"
          className="pr-18"
        >
          <Button
            type="button"
            variant="ghost"
            aria-pressed={isPasswordShown}
            aria-controls="password"
            onClick={() => setIsPasswordShown(!isPasswordShown)}
            className="absolute inset-y-0 right-2 my-auto px-3 font-normal text-muted-foreground active:not-aria-[haspopup]:translate-y-0"
          >
            {isPasswordShown ? "Hide" : "Show"}
          </Button>
        </GroupInput>
      </InputGroup>
      <GroupError id="login-error">
        {errors.email && errors.password
          ? "Enter your email address and password"
          : (errors.email?.[0] ?? errors.password?.[0] ?? error?.message)}
      </GroupError>
      <SubmitButton
        label="Sign in"
        pendingLabel="Signing in…"
        isPending={isBusy}
      />
      <Link
        href="/forgot-password"
        prefetch={false}
        className="mt-4 inline-flex h-11 items-center self-center px-3 text-sm font-semibold hover:underline"
      >
        Forgot password?
      </Link>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        New to Arrivee?{" "}
        <Link
          href="/arrivee-setup"
          className="font-semibold text-foreground hover:underline"
        >
          Set up your school
        </Link>
      </p>
    </form>
  );
}
