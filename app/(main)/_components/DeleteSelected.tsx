import { useQueryClient } from "@tanstack/react-query";
import DeleteButton from "./DeleteButton";

export default function DeleteSelected({
  ids,
  noun,
  description,
  queryKey,
  mutationFn,
}: {
  ids: number[];
  noun: string;
  description: string;
  queryKey: string[];
  mutationFn: (id: number) => Promise<void>;
}) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey });

  async function deleteAll() {
    const results = await Promise.allSettled(ids.map(mutationFn));
    const failed = results.filter((result) => result.status === "rejected");
    if (failed.length === 0) return;
    await refresh();
    throw new Error(
      `${failed.length} of ${ids.length} not deleted. ${failed[0].reason.message}`,
    );
  }

  return (
    <DeleteButton
      name={`${ids.length} ${noun}${ids.length === 1 ? "" : "s"}`}
      description={description}
      showName
      mutationFn={deleteAll}
      onDeleted={refresh}
    />
  );
}
