import { useQuery } from "@tanstack/react-query";
import ArriveeLoader from "@/components/loader";
import { Button } from "@/components/ui/button";
import { gatesQueryFn } from "@/lib/api";
import GateForm from "./GateForm";
import GateItem from "./GateItem";

export default function CampusGates({ campusId }: { campusId: number }) {
  const { data, error, refetch } = useQuery({
    queryKey: ["gates"],
    queryFn: gatesQueryFn,
  });
  const gates = data?.filter((gate) => gate.campus === campusId);

  return (
    <section className="border-t pt-4">
      <h3 className="font-medium">Gates</h3>
      <p className="text-muted-foreground">Gate changes save right away.</p>
      {error ? (
        <div role="alert" className="mt-3 flex flex-col items-start gap-2">
          <p className="text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : !gates ? (
        <ArriveeLoader size={48} className="mx-auto my-6" />
      ) : (
        <>
          <ul className="my-3 divide-y border-y">
            {gates.map((gate) => (
              <GateItem
                key={gate.id}
                gate={gate}
                canDelete={gates.length > 1}
              />
            ))}
          </ul>
          <GateForm campusId={campusId} />
        </>
      )}
    </section>
  );
}
