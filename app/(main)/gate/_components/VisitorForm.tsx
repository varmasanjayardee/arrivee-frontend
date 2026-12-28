import {
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { z } from "zod";
import ChoiceField from "@/app/(main)/_components/ChoiceField";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import ImageInput from "@/app/(main)/_components/ImageInput";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useDeskArea,
  useDeskInfo,
  useDeskOptions,
} from "@/hooks/use-visitor-desk";
import { uploadVisitorFileMutationFn } from "@/lib/api";
import type { DeskInfoType, DeskOptionsType } from "@/lib/types";
import {
  mobileNumber,
  optionalEmail,
  text,
} from "../../admission/setup/_components/schema";
import HostSelect from "./HostSelect";
import { optionalId, partySize } from "./schema";
import { useAddVisitor } from "./use-add-visitor";

const visitorSchema = z.object({
  name: text(150).min(1, "Enter the visitor's name"),
  phone_number: mobileNumber,
  email: optionalEmail,
  company: text(150),
  party_size: partySize,
  purpose: z.string(),
  host: optionalId,
  gate: optionalId,
  id_type: z.string(),
  id_last4: text(4).default(""),
  vehicle_number: text(20).transform((value) => value.toUpperCase()),
  badge_number: text(20).optional(),
  notes: text(2000),
  // Sent only when they are coming later.
  expected_at: z
    .string()
    .min(1, "Choose when they're coming")
    .transform((value) => new Date(value).toISOString())
    .optional(),
});

type VisitorValues = z.output<typeof visitorSchema>;
type FieldName = keyof VisitorValues;

export type VisitorDefaults = Partial<
  Record<"name" | "phone_number" | "email" | "company", string>
>;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t pt-5 first:border-0 first:pt-0">
      <h3 className="card-label">{title}</h3>
      {children}
    </section>
  );
}

function Fields({
  desk,
  options,
  defaults,
  onSaved,
}: {
  desk: DeskInfoType;
  options: DeskOptionsType;
  defaults: VisitorDefaults;
  onSaved: () => void;
}) {
  const isReception = useDeskArea() === "reception";
  const [errors, setErrors] = useState<Partial<Record<FieldName, string[]>>>(
    {},
  );
  const [isLater, setIsLater] = useState(false);
  const [idType, setIdType] = useState("");
  const [photo, setPhoto] = useState<File | "">("");
  const [idCopy, setIdCopy] = useState<File | "">("");
  const { mutate, isPending, error } = useAddVisitor(
    async (values: VisitorValues) => ({
      ...values,
      campus: desk.campuses[0]?.id,
      ...(photo && {
        photo_key: await uploadVisitorFileMutationFn("visitor_photo", photo),
      }),
      ...(idCopy && {
        id_document_key: await uploadVisitorFileMutationFn(
          "visitor_id",
          idCopy,
        ),
      }),
    }),
    onSaved,
  );
  const gates = desk.gates.map(({ id, name }) => ({
    value: String(id),
    label: name,
  }));
  const gate = String(desk.gate ?? desk.gates[0]?.id ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = visitorSchema.safeParse({
      gate,
      ...Object.fromEntries(formData),
    });
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      setErrors(fieldErrors);
      // The save button stays in view, so the field to fix may be scrolled away.
      event.currentTarget
        .querySelector<HTMLElement>(`#${Object.keys(fieldErrors)[0]}`)
        ?.focus();
      return;
    }
    setErrors({});
    mutate(result.data);
  }

  function renderInput(
    name: FieldName,
    label: string,
    props?: ComponentProps<typeof Input>,
  ) {
    return (
      <FormField id={name} label={label} error={errors[name]?.[0]}>
        <Input
          id={name}
          name={name}
          autoComplete="off"
          aria-invalid={!!errors[name]}
          aria-describedby={`${name}-error`}
          {...props}
        />
      </FormField>
    );
  }

  return (
    <>
      <form
        id="visitor-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4"
      >
        <Group title="Who's visiting">
          <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
            {renderInput("name", "Name", { defaultValue: defaults.name })}
            {renderInput("phone_number", "Mobile number", {
              type: "tel",
              placeholder: "98765 43210",
              defaultValue: defaults.phone_number,
            })}
            {renderInput("email", "Email (optional)", {
              type: "email",
              defaultValue: defaults.email,
            })}
            {renderInput("company", "Company or organisation (optional)", {
              defaultValue: defaults.company,
            })}
            {renderInput("party_size", "People", {
              type: "number",
              min: 1,
              defaultValue: 1,
            })}
          </div>
        </Group>
        <Group title="The visit">
          <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
            <FormField id="purpose" label="Purpose" error={errors.purpose?.[0]}>
              <OptionSelect
                id="purpose"
                name="purpose"
                defaultValue={
                  options.purposes.find(({ value }) => value === "meeting")
                    ?.value ?? options.purposes[0]?.value
                }
                options={options.purposes}
              />
            </FormField>
            <HostSelect hosts={options.hosts} />
            {gates.length > 1 && (
              <FormField id="gate" label="Gate" error={errors.gate?.[0]}>
                <OptionSelect
                  id="gate"
                  name="gate"
                  defaultValue={gate}
                  options={gates}
                />
              </FormField>
            )}
          </div>
          <ChoiceField
            name="when"
            label="When"
            defaultValue="now"
            options={[
              { value: "now", label: "Here now" },
              { value: "later", label: "Coming later" },
            ]}
            onChange={(value) => setIsLater(value === "later")}
          />
          {isLater &&
            renderInput("expected_at", "Date and time", {
              type: "datetime-local",
              className: "w-fit",
            })}
        </Group>
        <Group title="ID and vehicle">
          <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
            <FormField id="id_type" label="ID seen">
              <OptionSelect
                id="id_type"
                name="id_type"
                options={[{ value: "", label: "None" }, ...options.id_types]}
                onChange={setIdType}
              />
            </FormField>
            {idType &&
              renderInput("id_last4", "ID, last 4 characters only", {
                maxLength: 4,
              })}
            {renderInput("vehicle_number", "Vehicle number (optional)", {
              placeholder: "DL 01 AB 1234",
            })}
            {isReception &&
              renderInput("badge_number", "Badge number (optional)")}
          </div>
          {isReception && (
            <div className="grid gap-4 sm:grid-cols-2">
              <ImageInput
                id="photo"
                label="Visitor photo"
                types={["image/png", "image/jpeg", "image/webp"]}
                maxMb={5}
                onChange={setPhoto}
              />
              <ImageInput
                id="id_document"
                label="ID copy"
                types={["image/png", "image/jpeg", "image/webp"]}
                maxMb={5}
                onChange={setIdCopy}
              />
            </div>
          )}
        </Group>
        <Group title="Notes">
          <FormField
            id="notes"
            label="Anything the desk should know (optional)"
            error={errors.notes?.[0]}
          >
            <Textarea id="notes" name="notes" />
          </FormField>
        </Group>
      </form>
      <FormFooter
        formId="visitor-form"
        error={error}
        isPending={isPending}
        label="Add and show the pass"
      />
    </>
  );
}

export default function VisitorForm({
  defaults = {},
  onSaved,
}: {
  defaults?: VisitorDefaults;
  onSaved: () => void;
}) {
  const desk = useDeskInfo();
  const options = useDeskOptions();

  return (
    <FormLoader query={desk}>
      {(deskInfo) => (
        <FormLoader query={options}>
          {(deskOptions) => (
            <Fields
              desk={deskInfo}
              options={deskOptions}
              defaults={defaults}
              onSaved={onSaved}
            />
          )}
        </FormLoader>
      )}
    </FormLoader>
  );
}
