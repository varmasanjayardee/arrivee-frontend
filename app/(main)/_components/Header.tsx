"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Logo from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/auth-provider";
import { logoutMutationFn } from "@/lib/api";

export default function Header() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data } = useAuthContext();
  const { mutate, isPending, error } = useMutation({
    mutationFn: logoutMutationFn,
    onSuccess: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });

  return (
    <header className="flex h-16 items-center justify-between border-b px-6">
      <Logo url="/home" />
      <div className="flex items-center gap-4 text-sm">
        {error && (
          <span role="alert" className="text-destructive">
            {error.message}
          </span>
        )}
        <span>{data?.user.name || data?.user.email}</span>
        <Button variant="outline" disabled={isPending} onClick={() => mutate()}>
          Log out
        </Button>
      </div>
    </header>
  );
}
