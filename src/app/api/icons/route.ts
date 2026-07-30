import icons from "simple-icons/icons.json";
import { NextRequest, NextResponse } from "next/server";

const DEFAULT_ICON_SLUGS = [
  "python",
  "c",
  "cplusplus",
  "cmake",
  "ros",
  "linux",
  "pytorch",
  "tensorflow",
  "docker",
  "github",
  "opencv",
  "mysql",
  "postgresql",
  "flask",
  "latex",
];

const EXTRA_ALIASES: Record<string, string[]> = {
  cplusplus: ["cpp"],
  nodedotjs: ["node", "nodejs"],
  dotnet: [".net"],
};

const searchableIcons = icons.map((icon) => {
  const aliases = [
    ...(icon.aliases?.aka ?? []),
    ...(icon.aliases?.old ?? []),
    ...(icon.aliases?.dup?.map((alias) => alias.title) ?? []),
    ...Object.values(icon.aliases?.loc ?? {}),
    ...(EXTRA_ALIASES[icon.slug] ?? []),
  ];

  return {
    label: icon.title,
    value: icon.slug,
    color: `#${icon.hex}`,
    aliases,
    searchText: [icon.title, icon.slug, ...aliases].join(" ").toLowerCase(),
  };
});

const defaultIcons = DEFAULT_ICON_SLUGS.map((slug) =>
  searchableIcons.find((icon) => icon.value === slug)
).filter((icon): icon is NonNullable<typeof icon> => icon !== undefined);

const getMatchRank = (
  icon: (typeof searchableIcons)[number],
  query: string
) => {
  const title = icon.label.toLowerCase();
  const slug = icon.value.toLowerCase();
  const aliases = icon.aliases.map((alias) => alias.toLowerCase());

  if (title === query || slug === query || aliases.includes(query)) return 0;
  if (title.startsWith(query)) return 1;
  if (slug.startsWith(query)) return 2;
  if (aliases.some((alias) => alias.startsWith(query))) return 3;
  return 4;
};

export const GET = (request: NextRequest) => {
  const query = request.nextUrl.searchParams
    .get("q")
    ?.trim()
    .toLowerCase()
    .slice(0, 64);

  const matches =
    query === undefined || query.length === 0
      ? defaultIcons
      : searchableIcons
          .filter((icon) => icon.searchText.includes(query))
          .sort(
            (a, b) =>
              getMatchRank(a, query) - getMatchRank(b, query) ||
              a.label.localeCompare(b.label)
          )
          .slice(0, 20);

  return NextResponse.json(
    matches.map(({ label, value, color }) => ({ label, value, color }))
  );
};
