import { useState, type FormEvent, type ReactNode } from "react";
import { Check, Users } from "lucide-react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeskInfo } from "@/hooks/use-visitor-desk";
import type { FamilyMatchType } from "@/lib/types";
import { joinText } from "../../admission/_components/format";
import { text } from "../../admission/setup/_components/schema";
import { partySize } from "./schema";
import { useAddVisitor } from "./use-add-visitor";

const FAMILY_VISIT = "family";

const parentSchema = z.object({
  name: text(150).min(1, "Enter the visitor's name"),
  party_size: partySize,
  child: z.string(),
});

type ParentValues = z.output<typeof parentSchema>;

function VisitAbout({
  value,
  icon,
  label,
  hint,
  isDefault,
}: {
  value: string;
  icon: ReactNode;
  label: string;
  hint: string;
  isDefault?: boolean;
}) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-muted has-checked:bg-highlight-soft has-focus-visible:bg-muted">
      <input
        type="radio"
        name="child"
        value={value}
        defaultChecked={isDefault}
        className="sr-only"
      />
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <span className="grid size-5 shrink-0 place-items-center rounded-full border border-input text-transparent group-has-checked:border-primary group-has-checked:bg-primary group-has-checked:text-primary-foreground">
        <Check aria-hidden className="size-3" />
      </span>
    </label>
  );
}

export default function ParentVisitForm({
  family,
  onChangeFamily,
  onSaved,
}: {
  family: FamilyMatchType;
  onChangeFamily?: () => void;
  onSaved: () => void;
}) {
  const desk = useDeskInfo();
  const [errors, setErrors] = useState<
    Partial<Record<keyof ParentValues, string[]>>
  >({});
  const { mutate, isPending, error } = useAddVisitor(
    ({ child, ...values }: ParentValues) => ({
      ...values,
      campus: desk.data?.campuses[0]?.id,
      gate: desk.data?.gate ?? desk.data?.gates[0]?.id ?? null,
      purpose: "parent",
      phone_number: family.phone,
      email: family.email,
      application: child === FAMILY_VISIT ? undefined : Number(child),
    }),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = parentSchema.safeParse({
      child: FAMILY_VISIT,
      ...Object.fromEntries(formData),
    });
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  return (
    <>
      <form
        id="parent-visit-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4"
      >
        <div className="flex items-center gap-3">
          <UserAvatar
            name={family.name || family.email}
            photoUrl={null}
            className="size-12 text-base"
          />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold tracking-tight">
              {family.name || family.email}
            </p>
            <p className="mt-0.5 break-words text-muted-foreground">
              {family.name ? family.email : family.phone}
            </p>
          </div>
          {onChangeFamily && (
            <Button variant="outline" size="sm" onClick={onChangeFamily}>
              Change
            </Button>
          )}
        </div>
        {family.children.length > 0 && (
          <fieldset>
            <legend className="mb-2 text-[0.8125rem] font-semibold">
              Who are they here about?
            </legend>
            <div className="divide-y overflow-hidden rounded-2xl border">
              {family.children.map((child, index) => (
                <VisitAbout
                  key={child.id}
                  value={String(child.id)}
                  isDefault={index === 0}
                  icon={
                    <UserAvatar
                      name={child.name || "?"}
                      photoUrl={null}
                      className="group-has-checked:bg-card"
                    />
                  }
                  label={child.name || "Child not named yet"}
                  hint={joinText(child.grade, child.status)}
                />
              ))}
              <VisitAbout
                value={FAMILY_VISIT}
                icon={
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary group-has-checked:bg-card">
                    <Users aria-hidden className="size-4" />
                  </span>
                }
                label="The whole family"
                hint="Not about one child"
              />
            </div>
          </fieldset>
        )}
        <div className="grid gap-4 grid-cols-[minmax(0,1fr)_6rem]">
          <FormField id="name" label="Visitor's name" error={errors.name?.[0]}>
            <Input
              id="name"
              name="name"
              autoComplete="off"
              defaultValue={family.name}
              aria-invalid={!!errors.name}
              aria-describedby="name-error"
            />
          </FormField>
          <FormField
            id="party_size"
            label="People"
            error={errors.party_size?.[0]}
          >
            <Input
              id="party_size"
              name="party_size"
              type="number"
              min={1}
              defaultValue={1}
              aria-invalid={!!errors.party_size}
              aria-describedby="party_size-error"
            />
          </FormField>
        </div>
      </form>
      <FormFooter
        formId="parent-visit-form"
        error={error ?? desk.error}
        isPending={isPending || desk.isPending}
        label="Add and show the pass"
      />
    </>
  );
}
