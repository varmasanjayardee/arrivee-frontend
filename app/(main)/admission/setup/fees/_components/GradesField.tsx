import { useQuery } from "@tanstack/react-query";
import CheckboxField from "@/app/(main)/_components/CheckboxField";
import { gradesQueryFn } from "@/lib/api";

export default function GradesField({
  campusId,
  value,
  onChange,
}: {
  campusId: string;
  value: number[];
  onChange: (gradeIds: number[]) => void;
}) {
  const { data, error } = useQuery({
    queryKey: ["grades", { campus: campusId }],
    queryFn: () => gradesQueryFn({ campus: campusId }),
    enabled: !!campusId,
  });

  return (
    <fieldset>
      <legend className="text-[0.8125rem] font-semibold">Grades</legend>
      <p className="mt-1 mb-2 text-muted-foreground">
        With none ticked, the plan covers every grade that has no plan of its
        own.
      </p>
      {!!data?.length && (
        <>
          <CheckboxField
            label="Select all"
            checked={data.every((grade) => value.includes(grade.id))}
            onChange={(event) =>
              onChange(event.target.checked ? data.map(({ id }) => id) : [])
            }
          />
          <div className="mt-1 grid grid-cols-2 gap-x-3 border-t pt-1">
            {data.map(({ id, name }) => (
              <CheckboxField
                key={id}
                label={name}
                checked={value.includes(id)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...value, id]
                      : value.filter((gradeId) => gradeId !== id),
                  )
                }
              />
            ))}
          </div>
        </>
      )}
      {!data?.length && (
        <p role={error ? "alert" : "status"} className="text-muted-foreground">
          {!campusId
            ? "Choose a campus first."
            : (error?.message ??
              (data ? "This campus has no grades yet." : "Loading..."))}
        </p>
      )}
    </fieldset>
  );
}
