import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { updateLeadSettingsMutationFn } from "@/lib/api";
import type { LeadRuleType } from "@/lib/types";

const GROUPS: { value: LeadRuleType["group"]; label: string }[] = [
  { value: "source", label: "Where the lead came from" },
  { value: "recent", label: "How recently the family was active" },
  { value: "action", label: "What the family did" },
  { value: "call", label: "What the counsellor logged" },
];

const MAX_POINTS = 200;

const isValid = (value: string) =>
  /^-?\d+$/.test(value) && Math.abs(Number(value)) <= MAX_POINTS;

export default function PointsForm({
  rules,
  isAdmin,
}: {
  rules: LeadRuleType[];
  isAdmin: boolean;
}) {
  const getValues = (name: "points" | "start") =>
    Object.fromEntries(rules.map((rule) => [rule.key, String(rule[name])]));
  const [values, setValues] = useState(() => getValues("points"));
  const { mutate, isPending, error } = useAdmissionMutation(
    updateLeadSettingsMutationFn,
  );
  const changed = rules.filter(
    ({ key, points }) => values[key] !== String(points),
  );
  const hasInvalid = changed.some(({ key }) => !isValid(values[key]));
  const isCustom = rules.some(
    ({ key, start }) => values[key] !== String(start),
  );
  const message = hasInvalid
    ? `Use whole numbers from -${MAX_POINTS} to ${MAX_POINTS}`
    : error?.message;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    mutate({
      points: Object.fromEntries(
        changed.map(({ key }) => [key, Number(values[key])]),
      ),
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2">
        {GROUPS.map((group) => (
          <fieldset key={group.value} className="flex flex-col gap-1">
            <legend className="mb-2 text-[0.8125rem] font-semibold">
              {group.label}
            </legend>
            {rules
              .filter((rule) => rule.group === group.value)
              .map(({ key, label, points }) => (
                <label
                  key={key}
                  className="flex min-h-11 items-center justify-between gap-4"
                >
                  {label}
                  {isAdmin ? (
                    <Input
                      type="number"
                      value={values[key]}
                      aria-invalid={!isValid(values[key])}
                      onChange={(event) =>
                        setValues({ ...values, [key]: event.target.value })
                      }
                      className="w-24 text-right tabular-nums"
                    />
                  ) : (
                    <span className="text-sm font-semibold tabular-nums">
                      {points}
                    </span>
                  )}
                </label>
              ))}
          </fieldset>
        ))}
      </div>
      {isAdmin && (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
          {message && (
            <p role="alert" className="mr-auto text-destructive">
              {message}
            </p>
          )}
          {isCustom && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setValues(getValues("start"))}
            >
              Use the starting points
            </Button>
          )}
          <Button
            type="submit"
            disabled={!changed.length || hasInvalid || isPending}
          >
            {isPending ? "Saving..." : "Save points"}
          </Button>
        </div>
      )}
    </form>
  );
}
