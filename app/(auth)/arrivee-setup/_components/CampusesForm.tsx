import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { createSchoolMutationFn } from "@/lib/api";
import AuthHeading from "../../_components/AuthHeading";
import {
  GroupError,
  GroupInput,
  InputGroup,
} from "../../_components/InputGroup";
import SubmitButton from "../../_components/SubmitButton";
import type { SchoolValues } from "./SchoolForm";

const campusSchema = z.object({
  name: z.string().trim().min(2, "Enter a name for this campus"),
  area: z.string().trim().min(2, "Enter the area this campus is in"),
});

export type CampusRow = z.infer<typeof campusSchema> & { id: number };

function getErrors(campus: CampusRow) {
  const { error } = campusSchema.safeParse(campus);
  return error ? z.flattenError(error).fieldErrors : {};
}

export default function CampusesForm({
  setupToken,
  school,
  campuses,
  onChange,
  onBack,
}: {
  setupToken: string;
  school: SchoolValues;
  campuses: CampusRow[];
  onChange: (campuses: CampusRow[]) => void;
  onBack: () => void;
}) {
  const router = useRouter();
  const [isChecked, setIsChecked] = useState(false);
  const [removed, setRemoved] = useState<{ index: number; campus: CampusRow }>();
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: createSchoolMutationFn,
    onSuccess: () => router.replace("/home"),
  });
  const isBusy = isPending || isSuccess;

  const updateCampus = (id: number, values: Partial<CampusRow>) =>
    onChange(
      campuses.map((campus) =>
        campus.id === id ? { ...campus, ...values } : campus,
      ),
    );

  function addCampus() {
    const id = Math.max(...campuses.map((campus) => campus.id)) + 1;
    onChange([...campuses, { id, name: "", area: "" }]);
    setRemoved(undefined);
    setIsChecked(false);
  }

  function removeCampus(index: number) {
    setRemoved({ index, campus: campuses[index] });
    onChange(campuses.toSpliced(index, 1));
  }

  function undoRemove() {
    if (!removed) return;
    onChange(campuses.toSpliced(removed.index, 0, removed.campus));
    setRemoved(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = z.array(campusSchema).safeParse(campuses);
    setIsChecked(!result.success);
    if (result.success) {
      const { school_name, city } = school;
      mutate({
        setup_token: setupToken,
        school_name,
        city,
        campuses: result.data,
      });
    }
  }

  return (
    <>
      <AuthHeading title="Add your campuses">
        Step 2 of 2. Add every campus your school runs.
      </AuthHeading>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-7 flex flex-col gap-4 text-sm"
      >
        {campuses.map((campus, index) => {
          const errors = isChecked ? getErrors(campus) : {};
          const title = `Campus ${index + 1}`;
          const errorId = `campus-${campus.id}-error`;
          return (
            <fieldset key={campus.id} disabled={isBusy} aria-label={title}>
              <div className="mb-1 flex min-h-11 items-center justify-between">
                <span className="font-semibold">{title}</span>
                {campuses.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={`Remove ${title}`}
                    onClick={() => removeCampus(index)}
                    className="font-normal text-muted-foreground"
                  >
                    Remove
                  </Button>
                )}
              </div>
              <InputGroup>
                <GroupInput
                  label="Campus name"
                  value={campus.name}
                  maxLength={255}
                  aria-invalid={!!errors.name}
                  aria-describedby={errorId}
                  onChange={(event) =>
                    updateCampus(campus.id, { name: event.target.value })
                  }
                />
                <GroupInput
                  label="Area"
                  value={campus.area}
                  maxLength={255}
                  aria-invalid={!!errors.area}
                  aria-describedby={errorId}
                  onChange={(event) =>
                    updateCampus(campus.id, { area: event.target.value })
                  }
                />
              </InputGroup>
              <GroupError id={errorId}>
                {errors.name?.[0] ?? errors.area?.[0]}
              </GroupError>
            </fieldset>
          );
        })}
        {removed && (
          <p
            role="status"
            className="flex flex-wrap items-center justify-center text-muted-foreground"
          >
            {removed.campus.name.trim() || `Campus ${removed.index + 1}`}{" "}
            removed.
            <Button
              type="button"
              variant="link"
              onClick={undoRemove}
              className="px-2 text-foreground"
            >
              Undo
            </Button>
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={addCampus}
          className="h-12 text-base"
        >
          <Plus className="size-5" />
          Add another campus
        </Button>
        <p role="alert" className="min-h-5 text-center text-destructive">
          {error?.message}
        </p>
        <div className="flex items-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={onBack}
            className="h-14 px-6 text-base"
          >
            Back
          </Button>
          <div className="flex-1">
            <SubmitButton
              label="Finish setup"
              pendingLabel="Finishing setup…"
              isPending={isBusy}
            />
          </div>
        </div>
      </form>
    </>
  );
}
