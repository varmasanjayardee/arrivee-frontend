import { useId, type ComponentProps } from "react";
import FormField from "@/app/(main)/_components/FormField";
import ImageInput from "@/app/(main)/_components/ImageInput";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { BrandType, Choice } from "@/lib/types";
import { isColor } from "./brand";
import type { BrandErrors } from "./schema";
import type { BrandImage } from "./use-brand-draft";

type TextField = Exclude<
  keyof BrandType,
  | "logo"
  | "logo_key"
  | "hero_image"
  | "hero_image_key"
  | "font"
  | "login_highlights"
>;

const IMAGE_TYPES: ComponentProps<typeof ImageInput>["types"] = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
];

export default function BrandFields({
  brand,
  school,
  fonts,
  errors,
  onChange,
  onImageChange,
}: {
  brand: BrandType;
  school?: BrandType;
  fonts: Choice[];
  errors: BrandErrors;
  onChange: (changes: Partial<BrandType>) => void;
  onImageChange: (name: BrandImage, file: File | "") => void;
}) {
  // The school's fields and a campus's can be on the page together.
  const formId = useId();
  const schoolFont = fonts.find(({ value }) => value === school?.font)?.label;

  function getFieldProps(name: TextField, placeholder: string) {
    return {
      id: `${formId}-${name}`,
      value: brand[name],
      placeholder: school?.[name]
        ? `Same as the school: ${school[name]}`
        : placeholder,
      "aria-invalid": !!errors[name],
      "aria-describedby": `${formId}-${name}-error`,
    };
  }

  function renderInput(
    name: TextField,
    label: string,
    placeholder: string,
    type?: "tel" | "email" | "url",
  ) {
    return (
      <FormField
        id={`${formId}-${name}`}
        label={label}
        error={errors[name]?.[0]}
      >
        <Input
          {...getFieldProps(name, placeholder)}
          type={type}
          autoComplete="off"
          onChange={(event) => onChange({ [name]: event.target.value })}
        />
      </FormField>
    );
  }

  function renderColor(name: "primary" | "accent", label: string) {
    const color = [brand[name], school?.[name] ?? ""].find(isColor);
    return (
      <FormField
        id={`${formId}-${name}`}
        label={label}
        error={errors[name]?.[0]}
      >
        <div className="flex gap-2">
          <input
            type="color"
            aria-label={`${label} picker`}
            className="h-9 w-12 shrink-0 cursor-pointer rounded-lg border bg-transparent p-1"
            value={color ?? "#808080"}
            onChange={(event) => onChange({ [name]: event.target.value })}
          />
          <Input
            {...getFieldProps(name, "#1F6FEB")}
            spellCheck={false}
            onChange={(event) => onChange({ [name]: event.target.value })}
          />
        </div>
      </FormField>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-sm">
      <section className="flex flex-col gap-4">
        <h3 className="text-base font-semibold">Look</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageInput
            id={`${formId}-logo`}
            label="Logo"
            imageUrl={brand.logo}
            types={IMAGE_TYPES}
            maxMb={5}
            onChange={(file) => onImageChange("logo", file)}
          />
          <ImageInput
            id={`${formId}-hero_image`}
            label="Login page picture"
            imageUrl={brand.hero_image}
            types={IMAGE_TYPES}
            maxMb={5}
            onChange={(file) => onImageChange("hero_image", file)}
          />
          {renderColor("primary", "Main colour")}
          {renderColor("accent", "Highlight colour")}
        </div>
        <p className="text-muted-foreground">
          Button text turns black or white, whichever is easier to read on the
          main colour.
        </p>
        <FormField id={`${formId}-font`} label="Font">
          <OptionSelect
            id={`${formId}-font`}
            defaultValue={brand.font}
            options={[
              {
                value: "",
                label: school
                  ? `Same as the school${schoolFont ? ` (${schoolFont})` : ""}`
                  : "Default",
              },
              ...fonts,
            ]}
            onChange={(font) => onChange({ font })}
          />
        </FormField>
      </section>
      <section className="flex flex-col gap-4 border-t pt-6">
        <h3 className="text-base font-semibold">Login page</h3>
        {renderInput("login_title", "Heading", "Apply to Green Valley School")}
        <FormField
          id={`${formId}-login_intro`}
          label="Introduction"
          error={errors.login_intro?.[0]}
        >
          <Textarea
            {...getFieldProps(
              "login_intro",
              "Two lines on what makes the school special",
            )}
            onChange={(event) => onChange({ login_intro: event.target.value })}
          />
        </FormField>
        <FormField
          id={`${formId}-login_highlights`}
          label="Highlights, one per line, up to 6"
          error={errors.login_highlights?.[0]}
        >
          <Textarea
            id={`${formId}-login_highlights`}
            value={brand.login_highlights.join("\n")}
            placeholder={
              school?.login_highlights.length
                ? `Same as the school:\n${school.login_highlights.join("\n")}`
                : "Cambridge curriculum\nTransport across the city\nSmall classes"
            }
            aria-invalid={!!errors.login_highlights}
            aria-describedby={`${formId}-login_highlights-error`}
            onChange={(event) =>
              onChange({ login_highlights: event.target.value.split("\n") })
            }
          />
        </FormField>
      </section>
      <section className="flex flex-col gap-4 border-t pt-6">
        <h3 className="text-base font-semibold">Contact and footer</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {renderInput("help_phone", "Help line", "1800 102 7333", "tel")}
          {renderInput(
            "help_email",
            "Help email",
            "admissions@school.org",
            "email",
          )}
          {renderInput("website", "Website", "https://school.org", "url")}
          {renderInput(
            "privacy_url",
            "Privacy policy link",
            "https://school.org/privacy",
            "url",
          )}
          {renderInput(
            "email_from_name",
            "Emails come from",
            "Green Valley Admissions",
          )}
          {renderInput(
            "reply_to",
            "Replies go to",
            "admissions@school.org",
            "email",
          )}
        </div>
        {renderInput(
          "footer_text",
          "Footer line",
          "Affiliated to Cambridge Assessment International Education",
        )}
      </section>
    </div>
  );
}
