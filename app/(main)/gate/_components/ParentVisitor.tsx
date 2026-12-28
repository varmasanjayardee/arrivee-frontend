import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { ChevronRight, Search, Users } from "lucide-react";
import FormField from "@/app/(main)/_components/FormField";
import { FormSkeleton } from "@/app/(main)/_components/Skeletons";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeskArea } from "@/hooks/use-visitor-desk";
import { findFamiliesQueryFn } from "@/lib/api";
import type { FamilyMatchType } from "@/lib/types";
import { joinText } from "../../admission/_components/format";
import { mobileNumber } from "../../admission/setup/_components/schema";
import ParentVisitForm from "./ParentVisitForm";
import VisitorForm from "./VisitorForm";

export default function ParentVisitor({ onSaved }: { onSaved: () => void }) {
  const area = useDeskArea();
  const [phoneError, setPhoneError] = useState<string>();
  const [picked, setPicked] = useState<FamilyMatchType>();
  const { mutate, data, variables, isPending, error } = useMutation({
    mutationFn: (phone: string) => findFamiliesQueryFn(area, phone),
  });
  const hasMany = !!data && data.length > 1;
  const family = hasMany ? picked : data?.[0];
  const searchError = phoneError ?? error?.message;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = new FormData(event.currentTarget).get("phone");
    const result = mobileNumber.safeParse(phone);
    setPhoneError(result.error?.issues[0].message);
    if (!result.success) return;
    setPicked(undefined);
    mutate(result.data);
  }

  return (
    <>
      <form
        noValidate
        role="search"
        onSubmit={handleSubmit}
        className="border-b px-4 pb-3"
      >
        <FormField id="phone" label="Mobile number" error={searchError}>
          <div className="flex gap-2">
            <Input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="off"
              autoFocus
              placeholder="98765 43210"
              className="h-11 px-4 md:text-base"
              aria-invalid={!!searchError}
              aria-describedby="phone-error"
            />
            <Button type="submit" size="lg" disabled={isPending}>
              <Search />
              {isPending ? "Finding..." : "Find"}
            </Button>
          </div>
        </FormField>
      </form>
      {isPending && (
        <div className="px-4">
          <FormSkeleton />
        </div>
      )}
      {!data && !isPending && (
        <div className="flex flex-col items-center gap-3 px-8 py-12 text-center text-muted-foreground">
          <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-foreground">
            <Users aria-hidden className="size-6" />
          </span>
          <p className="max-w-64">
            Use the number they gave the school. The family and their children
            show here.
          </p>
        </div>
      )}
      {data?.length === 0 && (
        <>
          <p role="status" className="mx-4 rounded-xl bg-secondary px-4 py-3">
            <span className="block text-sm font-semibold">
              No family has this number
            </span>
            <span className="text-muted-foreground">
              Check it and search again, or add them as a general visitor below.
            </span>
          </p>
          <VisitorForm
            key={variables}
            defaults={{ phone_number: variables }}
            onSaved={onSaved}
          />
        </>
      )}
      {hasMany && !family && (
        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <p className="font-semibold">
            {data.length} families have this number. Which one is here?
          </p>
          <ul className="mt-3 grid gap-2">
            {data.map((match) => (
              <li key={match.id}>
                <button
                  type="button"
                  onClick={() => setPicked(match)}
                  className="flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors outline-none hover:bg-muted focus-visible:border-ring"
                >
                  <UserAvatar
                    name={match.name || match.email}
                    photoUrl={null}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      {match.name || match.email}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {joinText(
                        match.children.map(({ name }) => name).join(", ") ||
                          "No child added yet",
                        match.name && match.email,
                      )}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {family && (
        <ParentVisitForm
          key={family.id}
          family={family}
          onChangeFamily={hasMany ? () => setPicked(undefined) : undefined}
          onSaved={onSaved}
        />
      )}
    </>
  );
}
