import { useState, type FormEvent } from "react";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import ImageInput from "@/app/(main)/_components/ImageInput";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useDeskOptions } from "@/hooks/use-visitor-desk";
import {
  updateVisitorMutationFn,
  uploadVisitorFileMutationFn,
} from "@/lib/api";
import type { DeskVisitType } from "@/lib/types";
import { text } from "../../admission/setup/_components/schema";
import HostSelect from "../../gate/_components/HostSelect";
import { optionalId, partySize } from "../../gate/_components/schema";

const editSchema = z.object({
  host: optionalId,
  party_size: partySize,
  badge_number: text(20),
  vehicle_number: text(20).transform((value) => value.toUpperCase()),
  notes: text(2000),
});

type EditValues = z.output<typeof editSchema>;

export default function EditVisitForm({
  visit,
  onSaved,
}: {
  visit: DeskVisitType;
  onSaved: () => void;
}) {
  const options = useDeskOptions();
  const [errors, setErrors] = useState<
    Partial<Record<keyof EditValues, string[]>>
  >({});
  // Undefined leaves the saved image as it is, and "" removes it.
  const [photo, setPhoto] = useState<File | "">();
  const [idCopy, setIdCopy] = useState<File | "">();
  const { mutate, isPending, error } = useAdmissionMutation(
    async (values: EditValues) =>
      updateVisitorMutationFn(visit.id, {
        ...values,
        photo_key: photo
          ? await uploadVisitorFileMutationFn("visitor_photo", photo)
          : photo,
        id_document_key: idCopy
          ? await uploadVisitorFileMutationFn("visitor_id", idCopy)
          : idCopy,
      }),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = editSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  function renderInput(
    name: "party_size" | "badge_number" | "vehicle_number",
    label: string,
    type = "text",
  ) {
    return (
      <FormField id={name} label={label} error={errors[name]?.[0]}>
        <Input
          id={name}
          name={name}
          type={type}
          autoComplete="off"
          defaultValue={visit[name]}
          aria-invalid={!!errors[name]}
          aria-describedby={`${name}-error`}
        />
      </FormField>
    );
  }

  return (
    <FormLoader query={options}>
      {({ hosts }) => (
        <>
          <form
            id="edit-visit-form"
            noValidate
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
          >
            <HostSelect hosts={hosts} defaultValue={visit.host} />
            {renderInput("party_size", "People", "number")}
            {renderInput("badge_number", "Badge number")}
            {renderInput("vehicle_number", "Vehicle number")}
            <ImageInput
              id="photo"
              label="Visitor photo"
              imageUrl={visit.photo}
              types={["image/png", "image/jpeg", "image/webp"]}
              maxMb={5}
              onChange={setPhoto}
            />
            <ImageInput
              id="id_document"
              label="ID copy"
              imageUrl={visit.id_document}
              types={["image/png", "image/jpeg", "image/webp"]}
              maxMb={5}
              onChange={setIdCopy}
            />
            <FormField id="notes" label="Notes" error={errors.notes?.[0]}>
              <Textarea id="notes" name="notes" defaultValue={visit.notes} />
            </FormField>
          </form>
          <FormFooter
            formId="edit-visit-form"
            error={error}
            isPending={isPending}
          />
        </>
      )}
    </FormLoader>
  );
}
