import { useMutation, useQueryClient } from "@tanstack/react-query";

// Any change to a lead, application or visit moves the numbers on every admissions page.
export function useAdmissionMutation<TVariables = void, TResult = void>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
  onSaved?: (result: TResult) => void,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["admissions"] });
      onSaved?.(result);
    },
  });
}
