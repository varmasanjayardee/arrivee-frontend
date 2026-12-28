import { useRouter } from "next/navigation";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { createVisitorMutationFn } from "@/lib/api";
import type { VisitorInput } from "@/lib/types";

export function useAddVisitor<TValues>(
  getInput: (values: TValues) => VisitorInput | Promise<VisitorInput>,
  onSaved: () => void,
) {
  const area = useDeskArea();
  const router = useRouter();

  return useAdmissionMutation(
    async (values: TValues) =>
      createVisitorMutationFn(area, await getInput(values)),
    ({ id }) => {
      onSaved();
      router.push(`/${area}/visitors/${id}`);
    },
  );
}
