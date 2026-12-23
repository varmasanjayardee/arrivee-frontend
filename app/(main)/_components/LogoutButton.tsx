"use client";

import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-logout";

export default function LogoutButton() {
  const { mutate, isPending, error } = useLogout();

  return (
    <>
      {error && (
        <span role="alert" className="text-sm text-destructive">
          {error.message}
        </span>
      )}
      <Button variant="outline" disabled={isPending} onClick={() => mutate()}>
        Log out
      </Button>
    </>
  );
}
