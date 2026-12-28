import type { BrandType } from "@/lib/types";

// The family portal's own look when a school leaves these blank.
export const PORTAL = {
  primary: "#20496A",
  accent: "#9E292B",
  paper: "#EEEEEE",
};

export const BLANK_BRAND: BrandType = {
  logo: "",
  logo_key: "",
  hero_image: "",
  hero_image_key: "",
  primary: "",
  accent: "",
  font: "",
  login_title: "",
  login_intro: "",
  login_highlights: [],
  help_phone: "",
  help_email: "",
  website: "",
  footer_text: "",
  privacy_url: "",
  email_from_name: "",
  reply_to: "",
};

export const isColor = (value: string) => /^#[0-9a-fA-F]{6}$/.test(value);

// Black or white, whichever is easier to read on the colour (WCAG luminance).
export function getTextColor(color: string) {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
    .map((value) =>
      value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return (luminance + 0.05) ** 2 > 0.05 * 1.05 ? "#000000" : "#ffffff";
}

// What families see: a blank campus field uses the school's.
export function mergeBrands(own: BrandType, school: BrandType): BrandType {
  const filled = Object.entries(own).filter(([, value]) => value.length > 0);
  return { ...school, ...Object.fromEntries(filled) };
}
