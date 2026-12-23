"use client";

import { useSyncExternalStore } from "react";
import AuthHeading from "../_components/AuthHeading";
import BackLink from "../_components/BackLink";
import LoginForm from "./_components/LoginForm";
import Welcome from "./_components/Welcome";

const SIGN_IN_HASH = "#sign-in";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export default function LoginPage() {
  const isSignIn = useSyncExternalStore(
    subscribe,
    () => window.location.hash === SIGN_IN_HASH,
    () => false,
  );

  return (
    <div
      key={String(isSignIn)}
      className="flex flex-col duration-200 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1"
    >
      {isSignIn ? (
        <>
          <BackLink href="#" />
          <AuthHeading title="Sign in to Arrivee" />
          <LoginForm />
        </>
      ) : (
        <>
          <AuthHeading title="Welcome to Arrivee">
            Choose where to begin.
          </AuthHeading>
          <Welcome signInHref={SIGN_IN_HASH} />
        </>
      )}
    </div>
  );
}
