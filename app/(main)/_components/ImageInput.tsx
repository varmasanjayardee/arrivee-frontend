import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TYPE_LABELS = {
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WEBP",
  "image/svg+xml": "SVG",
};

type ImageType = keyof typeof TYPE_LABELS;

export default function ImageInput({
  id,
  label,
  imageUrl,
  types,
  maxMb,
  onChange,
}: {
  id: string;
  label: string;
  imageUrl?: string;
  types: ImageType[];
  maxMb: number;
  onChange: (file: File | "") => void;
}) {
  const [preview, setPreview] = useState(imageUrl);
  const [error, setError] = useState("");
  const typeNames = types.map((type) => TYPE_LABELS[type]).join(", ");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!types.some((type) => type === file.type)) {
      setError(`Choose one of these image types: ${typeNames}`);
      return;
    }
    if (file.size > maxMb * 1024 * 1024) {
      setError(`Choose an image of ${maxMb} MB or less`);
      return;
    }
    setError("");
    setPreview(URL.createObjectURL(file));
    onChange(file);
  }

  function handleRemove() {
    setError("");
    setPreview("");
    onChange("");
  }

  return (
    <div className="relative flex flex-col gap-2">
      <p className="font-semibold">{label}</p>
      <div className="flex items-center gap-3">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground">
          {preview ? (
            <Image
              src={preview}
              alt={label}
              width={64}
              height={64}
              unoptimized
              className="size-full object-contain"
            />
          ) : (
            <ImageIcon className="size-6" />
          )}
        </div>
        <input
          id={id}
          type="file"
          className="peer sr-only"
          accept={types.join(",")}
          aria-invalid={!!error}
          aria-describedby={`${id}-hint ${id}-error`}
          onChange={handleChange}
        />
        <label
          htmlFor={id}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "cursor-pointer peer-focus-visible:border-ring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
          )}
        >
          {preview ? "Change image" : "Choose image"}
          <span className="sr-only"> for {label}</span>
        </label>
        {preview && (
          <Button type="button" variant="ghost" onClick={handleRemove}>
            Remove
          </Button>
        )}
      </div>
      <p id={`${id}-hint`} className="text-muted-foreground">
        {typeNames}, up to {maxMb} MB.
      </p>
      <p id={`${id}-error`} className="text-destructive">
        {error}
      </p>
    </div>
  );
}
