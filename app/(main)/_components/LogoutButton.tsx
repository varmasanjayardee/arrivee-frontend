"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { logoutMutationFn } from "@/lib/api";

export default function LogoutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate, isPending, error } = useMutation({
    mutationFn: logoutMutationFn,
    onSuccess: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });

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
