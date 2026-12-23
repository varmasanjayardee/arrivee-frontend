import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { updateCampusBrandMutationFn } from "@/lib/api";
import type {
  BrandInput,
  BrandType,
  CampusBrandType,
  CampusType,
  Choice,
} from "@/lib/types";
import BrandFields from "./BrandFields";
import BrandPreview from "./BrandPreview";
import { BLANK_BRAND, mergeBrands } from "./brand";
import { brandSchema, type BrandErrors } from "./schema";
import { useBrandDraft } from "./use-brand-draft";

export default function CampusBrandForm({
  campus,
  own,
  school,
  schoolName,
  fonts,
  onSaved,
}: {
  campus: CampusType;
  own?: CampusBrandType;
  school: BrandType;
  schoolName: string;
  fonts: Choice[];
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<BrandErrors>({});
  const { draft, isChanged, change, changeImage, uploadImages } =
    useBrandDraft<BrandType>(own ?? BLANK_BRAND);
  const { mutate, isPending, error } = useMutation({
    mutationFn: async (data: BrandInput) =>
      updateCampusBrandMutationFn(campus.id, {
        ...data,
        ...(await uploadImages()),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["branding"] });
      onSaved();
    },
  });
  // The portal uses the campus's logo before the school's.
  const inherited = { ...school, logo: campus.logo || school.logo };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isChanged) {
      onSaved();
      return;
    }
    const result = brandSchema.safeParse(draft);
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
        id="campus-brand-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4"
      >
        <div className="shrink-0">
          <BrandPreview
            brand={mergeBrands(draft, inherited)}
            schoolName={schoolName}
            campusNames={[campus.name]}
          />
        </div>
        <BrandFields
          brand={draft}
          school={inherited}
          fonts={fonts}
          errors={errors}
          onChange={change}
          onImageChange={changeImage}
        />
      </form>
      <FormFooter
        formId="campus-brand-form"
        error={error}
        isPending={isPending}
      />
    </>
  );
}
