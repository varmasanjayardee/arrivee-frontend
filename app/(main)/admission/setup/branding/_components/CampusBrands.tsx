import { useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import FormLoader from "@/app/(main)/_components/FormLoader";
import FormSheet from "@/app/(main)/_components/FormSheet";
import { Badge } from "@/components/ui/badge";
import { resetCampusBrandMutationFn } from "@/lib/api";
import type { BrandingType, CampusType } from "@/lib/types";
import CampusBrandForm from "./CampusBrandForm";

export default function CampusBrands({
  branding,
  schoolName,
  campusesQuery,
}: {
  branding: BrandingType;
  schoolName: string;
  campusesQuery: UseQueryResult<CampusType[]>;
}) {
  const queryClient = useQueryClient();

  return (
    <section className="flex flex-col gap-3 text-sm">
      <h2 className="text-base font-semibold">Campus looks</h2>
      <FormLoader query={campusesQuery}>
        {(campuses) => (
          <ul className="divide-y rounded-xl border bg-card">
            {campuses.map((campus) => {
              const own = branding.campuses.find(
                (brand) => brand.campus === campus.id,
              );
              return (
                <li key={campus.id} className="flex items-center gap-3 p-3">
                  <p className="min-w-0 flex-1 truncate font-medium">
                    {campus.name}
                  </p>
                  <Badge variant={own ? "secondary" : "outline"}>
                    {own ? "Own look" : "Uses the school's look"}
                  </Badge>
                  <div className="flex w-20 justify-end">
                    {own && (
                      <DeleteButton
                        name={`${campus.name}'s own look`}
                        description="This campus goes back to the school's look. Its own logo, colours and text are deleted."
                        mutationFn={() => resetCampusBrandMutationFn(campus.id)}
                        onDeleted={() =>
                          queryClient.invalidateQueries({
                            queryKey: ["branding"],
                          })
                        }
                      />
                    )}
                    <FormSheet
                      label="campus look"
                      editName={campus.name}
                      description={`Fill in only what's different at ${campus.name}. Blank fields use the school's.`}
                    >
                      {(close) => (
                        <CampusBrandForm
                          campus={campus}
                          own={own}
                          school={branding.school}
                          schoolName={schoolName}
                          fonts={branding.fonts}
                          onSaved={close}
                        />
                      )}
                    </FormSheet>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </FormLoader>
    </section>
  );
}
