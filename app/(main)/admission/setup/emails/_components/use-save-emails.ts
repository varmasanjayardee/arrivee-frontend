import { useQueryClient } from "@tanstack/react-query";
import { emailSetupQueryFn, updateEmailSetupMutationFn } from "@/lib/api";
import type { EmailSetupInput, EmailSetupType } from "@/lib/types";

// A save sends every template, so it starts from the server's latest list:
// an email someone else just added stays.
export function useSaveEmails() {
  const queryClient = useQueryClient();

  return async (change: (latest: EmailSetupType) => EmailSetupInput) => {
    const input = change(await emailSetupQueryFn());
    const saved = await updateEmailSetupMutationFn(input);
    queryClient.setQueryData(["email-setup"], saved);
    // The sender's name and reply address are also on the Branding page.
    if (input.brand) queryClient.invalidateQueries({ queryKey: ["branding"] });
    return saved;
  };
}
