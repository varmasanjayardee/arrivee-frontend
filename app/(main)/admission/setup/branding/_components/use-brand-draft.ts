import { useState } from "react";
import { uploadFileMutationFn } from "@/lib/api";
import type { BrandType } from "@/lib/types";

export type BrandImage = "logo" | "hero_image";

// Image links are signed again on every load, so a new link isn't an edit.
const toComparable = (brand: BrandType) =>
  JSON.stringify({ ...brand, logo: "", hero_image: "" });

export function useBrandDraft<TBrand extends BrandType>(saved: TBrand) {
  const [edited, setEdited] = useState<TBrand>();
  const [files, setFiles] = useState<Partial<Record<BrandImage, File>>>({});
  // Used as a key, so the inputs start again from the saved values.
  const [resetCount, setResetCount] = useState(0);
  const draft = edited ?? saved;

  function change(changes: Partial<TBrand>) {
    setEdited({ ...draft, ...changes });
  }

  function changeImage(name: BrandImage, file: File | "") {
    setFiles({ ...files, [name]: file || undefined });
    setEdited({
      ...draft,
      [name]: file && URL.createObjectURL(file),
      ...(!file && { [`${name}_key`]: "" }),
    });
  }

  async function uploadImages() {
    const upload = (name: BrandImage) => {
      const file = files[name];
      return file
        ? uploadFileMutationFn("brand_image", file)
        : draft[`${name}_key`];
    };
    const [logo_key, hero_image_key] = await Promise.all([
      upload("logo"),
      upload("hero_image"),
    ]);
    return { logo_key, hero_image_key };
  }

  function reset() {
    setEdited(undefined);
    setFiles({});
    setResetCount((count) => count + 1);
  }

  return {
    draft,
    isChanged:
      !!files.logo ||
      !!files.hero_image ||
      toComparable(draft) !== toComparable(saved),
    resetCount,
    change,
    changeImage,
    uploadImages,
    reset,
  };
}
