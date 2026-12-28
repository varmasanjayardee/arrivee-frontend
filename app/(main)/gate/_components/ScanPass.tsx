"use client";

import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import FormField from "@/app/(main)/_components/FormField";
import PageHeader from "@/app/(main)/_components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { deskVisitActionMutationFn, visitByCodeQueryFn } from "@/lib/api";
import Section from "../../admission/_components/Section";
import PassCamera from "./PassCamera";

export default function ScanPass() {
  const area = useDeskArea();
  const router = useRouter();
  const { mutate, isPending, isSuccess, error } = useAdmissionMutation(
    async (text: string) => {
      const code = text.trim().toUpperCase();
      const visit = await visitByCodeQueryFn(area, code);
      if (!visit) {
        throw new Error(
          `No visit has the pass code ${code}. Check the code, or add them as a visitor.`,
        );
      }
      if (visit.status === "expected") {
        await deskVisitActionMutationFn(area, visit.id, "check_in");
      }
      return visit;
    },
    ({ id }) => router.push(`/${area}/visitors/${id}`),
  );
  const isBusy = isPending || isSuccess;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutate(String(new FormData(event.currentTarget).get("code")));
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
      <PageHeader
        title="Scan a pass"
        description="Hold the visitor's pass up to the camera. Someone expected is checked in at once."
      />
      <PassCamera isPaused={isBusy} onScan={mutate} />
      <Section title="Or type the pass code">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <FormField id="code" label="Pass code" error={error?.message}>
            <Input
              id="code"
              name="code"
              required
              maxLength={6}
              autoComplete="off"
              className="font-mono tracking-widest uppercase"
              aria-invalid={!!error}
              aria-describedby="code-error"
            />
          </FormField>
          <Button type="submit" size="lg" disabled={isBusy}>
            {isBusy ? "Checking..." : "Find the pass"}
          </Button>
        </form>
      </Section>
    </div>
  );
}
