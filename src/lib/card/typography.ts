import { FontWeight } from "@/types";

// This name is used in both a CSS string and an SVG attribute.
const familyPattern = new RegExp("^[\\p{L}\\p{M}\\p{N} ._-]{1,64}$", "u");

export const fontFamilyName = (value: string) => {
  const name = value.trim();
  return familyPattern.test(name) ? name : "Segoe UI";
};

export const titleWeight = (weight: string) => {
  switch (weight.toLowerCase().trim()) {
    case "thin":
      return FontWeight.THIN;
    case "bold":
      return FontWeight.BOLD;
    case "normal":
      return FontWeight.NORMAL;
    default:
      return FontWeight.SEMIBOLD;
  }
};
