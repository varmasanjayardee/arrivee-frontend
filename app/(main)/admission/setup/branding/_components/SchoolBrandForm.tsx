import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { updateSchoolBrandMutationFn } from "@/lib/api";
import type { BrandingType, SchoolBrandInput } from "@/lib/types";
import BrandFields from "./BrandFields";
import BrandPreview from "./BrandPreview";
import PortalAddress from "./PortalAddress";
import { schoolBrandSchema, type BrandErrors } from "./schema";
import { useBrandDraft } from "./use-brand-draft";

export default function SchoolBrandForm({
  branding,
  schoolName,
  campusNames,
}: {
  branding: BrandingType;
  schoolName: string;
  campusNames: string[];
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<BrandErrors>({});
  const {
    draft,
    isChanged,
    resetCount,
    change,
    changeImage,
    uploadImages,
    reset,
  } = useBrandDraft(branding.school);
  const save = useMutation({
    mutationFn: async (data: SchoolBrandInput) =>
      updateSchoolBrandMutationFn({ ...data, ...(await uploadImages()) }),
    onSuccess: (school) => {
      queryClient.setQueryData<BrandingType>(
        ["branding"],
        (current) => current && { ...current, school },
      );
      reset();
    },
  });
  const hasErrors = Object.keys(errors).length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = schoolBrandSchema.safeParse(draft);
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    save.mutate(result.data);
  }

  function handleDiscard() {
    setErrors({});
    save.reset();
    reset();
  }

  function getStatus() {
    if (save.error) return `Not saved: ${save.error.message}`;
    if (hasErrors) return "Fix the highlighted fields to save.";
    if (isChanged) return "You have unsaved changes.";
    return save.isSuccess
      ? "Saved. The portal shows it now."
      : "All changes saved.";
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="School branding"
      className="flex flex-col gap-6"
    >
      <PortalAddress
        draft={draft}
        saved={branding.school}
        domain={branding.domain}
        error={errors.subdomain?.[0]}
        onChange={change}
      />
      <BrandPreview
        brand={draft}
        schoolName={schoolName}
        campusNames={campusNames}
      />
      <div className="rounded-xl border bg-card p-6">
        <BrandFields
          key={resetCount}
          brand={draft}
          fonts={branding.fonts}
          errors={errors}
          onChange={change}
          onImageChange={changeImage}
        />
      </div>
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-lg">
        <p
          role={save.error || hasErrors ? "alert" : "status"}
          className={`min-w-0 flex-1 text-sm ${save.error || hasErrors ? "text-destructive" : "text-muted-foreground"}`}
        >
          {getStatus()}
        </p>
        {isChanged && (
          <Button
            type="button"
            variant="outline"
            disabled={save.isPending}
            onClick={handleDiscard}
          >
            Discard
          </Button>
        )}
        <Button type="submit" disabled={!isChanged || save.isPending}>
          {save.isPending ? "Saving..." : "Save branding"}
        </Button>
      </div>
    </form>
  );
}
