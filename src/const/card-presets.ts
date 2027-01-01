import { Card } from "@/types";
import groups from "../../data/blog/tech_stack.json";
import profile from "../../data/jungseong-card.json";

// Match by name so moving a badge never assigns it a neighbor's label.
const labelKey = (label: string) => label.toLowerCase().replace(/[\s-]/g, "");
const blogLabels = new Map(
  groups.flatMap(({ items }) =>
    items.map((label) => [labelKey(label), label] as const)
  )
);
const blogLines = profile.lines.map((line) => {
  return {
    ...line,
    badges: line.badges.map((badge) => ({
      ...badge,
      label: blogLabels.get(labelKey(badge.label)) ?? badge.label,
    })),
  };
});

// Use short references in generated URLs only for unchanged, bundled icons.
export const presetIcons = new Map(
  profile.lines.flatMap(({ badges }) =>
    badges.flatMap(({ customIconId, icon }) =>
      customIconId ? [["@" + customIconId, icon] as const] : []
    )
  )
);

const blogCard: Card = {
  ...profile,
  lines: blogLines,
  width: 696,
  gap: 9,
  titleAlign: "left",
  align: "left",
  showBorder: false,
  borderRadius: 0,
  fontSize: 30,
  titleColor: "",
  subtitleColor: "",
};

export const cardPresets = [
  { id: "readme", name: "JungSeong/README.md", card: profile },
  {
    id: "blog-dark",
    name: "Blog · Dark",
    card: { ...blogCard, theme: "blog_dark" },
  },
  {
    id: "blog-light",
    name: "Blog · Light",
    card: { ...blogCard, theme: "blog_light" },
  },
];
