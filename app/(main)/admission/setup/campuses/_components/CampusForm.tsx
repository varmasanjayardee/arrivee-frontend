import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import ImageInput from "@/app/(main)/_components/ImageInput";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createCampusMutationFn,
  updateCampusMutationFn,
  uploadFileMutationFn,
} from "@/lib/api";
import type { CampusType } from "@/lib/types";
import CampusGates from "./CampusGates";

const coordinate = (label: string, max: number) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value === "" || Math.abs(Number(value)) <= max,
      `${label} must be a number from -${max} to ${max}`,
    )
    // The backend accepts at most 6 decimal places.
    .transform((value) => (value === "" ? null : Number(value).toFixed(6)));

const campusSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(255),
    address: z.string().trim(),
    latitude: coordinate("Latitude", 90),
    longitude: coordinate("Longitude", 180),
    vr_link: z
      .union([
        z.literal(""),
        z
          .url({
            protocol: /^https?$/,
            error: "Enter a full link that starts with https://",
          })
          .max(200, "Use a link of 200 characters or fewer"),
      ])
      .transform((value) => value || null),
  })
  .refine((data) => (data.latitude === null) === (data.longitude === null), {
    message: "Enter both latitude and longitude, or neither",
    path: ["latitude"],
  });

type CampusValues = z.output<typeof campusSchema>;
type FieldName = keyof CampusValues;
type FieldErrors = Partial<Record<FieldName, string[]>>;

const FIELDS: { name: FieldName; label: string; placeholder?: string }[] = [
  { name: "name", label: "Name" },
  {
    name: "address",
    label: "Address",
    placeholder: "Street, area, city and PIN code",
  },
  { name: "latitude", label: "Latitude", placeholder: "28.5355" },
  { name: "longitude", label: "Longitude", placeholder: "77.3910" },
  { name: "vr_link", label: "Virtual tour link", placeholder: "https://" },
];

export default function CampusForm({
  campus,
  onSaved,
}: {
  campus?: CampusType;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [logo, setLogo] = useState<File | "">();
  const [photo, setPhoto] = useState<File | "">();
  const { mutate, isPending, error } = useMutation({
    mutationFn: async (values: CampusValues) => {
      const data = {
        ...values,
        logo_key: logo ? await uploadFileMutationFn("campus_logo", logo) : logo,
        photo_key: photo
          ? await uploadFileMutationFn("campus_photo", photo)
          : photo,
      };
      return campus
        ? updateCampusMutationFn(campus.id, data)
        : createCampusMutationFn(data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["campuses"] });
      onSaved();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = campusSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4">
        <form
          id="campus-form"
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <ImageInput
            id="logo"
            label="Campus logo"
            imageUrl={campus?.logo}
            types={["image/png", "image/jpeg", "image/webp", "image/svg+xml"]}
            maxMb={2}
            onChange={setLogo}
          />
          <ImageInput
            id="photo"
            label="Campus photo"
            imageUrl={campus?.photo}
            types={["image/png", "image/jpeg", "image/webp"]}
            maxMb={5}
            onChange={setPhoto}
          />
          {FIELDS.map(({ name, label, placeholder }) => {
            const Control = name === "address" ? Textarea : Input;
            return (
              <FormField
                key={name}
                id={name}
                label={label}
                error={errors[name]?.[0]}
              >
                <Control
                  id={name}
                  name={name}
                  placeholder={placeholder}
                  defaultValue={campus?.[name] ?? ""}
                  aria-invalid={!!errors[name]}
                  aria-describedby={`${name}-error`}
                />
              </FormField>
            );
          })}
        </form>
        {campus && <CampusGates campusId={campus.id} />}
      </div>
      <FormFooter formId="campus-form" error={error} isPending={isPending} />
    </>
  );
}
