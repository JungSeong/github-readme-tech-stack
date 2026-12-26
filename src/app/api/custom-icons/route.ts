import { createHash } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

const HEX_COLOR_REGEX = /^#[a-fA-F0-9]{6}$/;
const MAX_SVG_LENGTH = 512 * 1024;
const CUSTOM_ICON_DIRECTORY = path.join(process.cwd(), "data", "custom-icons");

type CustomIconRequest = {
  id?: unknown;
  sourceFile?: unknown;
  label?: unknown;
  color?: unknown;
  colorMode?: unknown;
  svg?: unknown;
};

type CustomIconMetadata = {
  id: string;
  sourceFile: string;
  svgFile: string;
  label: string;
  colorMode: "original" | "custom";
  color: string | null;
  createdAt: string;
  updatedAt: string;
};

const createSlug = (filename: string) => {
  const basename = path.basename(filename, path.extname(filename));
  const slug = basename
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  return slug.length > 0 ? slug.slice(0, 48) : "custom-icon";
};

const readMetadata = async (id: string): Promise<CustomIconMetadata | null> => {
  if (!/^[a-z0-9_-]{1,48}-[a-f0-9]{10}$/.test(id)) return null;
  try {
    const data = await readFile(
      path.join(CUSTOM_ICON_DIRECTORY, `${id}.json`),
      "utf8"
    );
    const metadata: CustomIconMetadata = JSON.parse(data);
    return metadata.id === id ? metadata : null;
  } catch {
    return null;
  }
};

const saveIcon = async (metadata: CustomIconMetadata, svg?: string) => {
  const base = path.join(CUSTOM_ICON_DIRECTORY, metadata.id);
  try {
    if (svg !== undefined) {
      await mkdir(CUSTOM_ICON_DIRECTORY, { recursive: true });
      await writeFile(`${base}.svg`, svg, "utf8");
    }
    await writeFile(`${base}.json`, JSON.stringify(metadata, null, 2), "utf8");
    return NextResponse.json(metadata);
  } catch {
    return NextResponse.json(
      { error: "Unable to save the custom icon locally." },
      { status: 500 }
    );
  }
};

export const GET = async (request: Request) => {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const metadata = await readMetadata(id);
  if (metadata) {
    try {
      const svg = await readFile(
        path.join(CUSTOM_ICON_DIRECTORY, `${id}.svg`),
        "utf8"
      );
      return NextResponse.json({ ...metadata, svg });
    } catch {
      return NextResponse.json(
        { error: "Original SVG not found." },
        { status: 404 }
      );
    }
  }
  return NextResponse.json(
    { error: "Custom icon not found." },
    { status: 404 }
  );
};

export const POST = async (request: Request) => {
  let body: CustomIconRequest;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const label = typeof body.label === "string" ? body.label.trim() : "";
  const color = typeof body.color === "string" ? body.color : "";
  const colorMode: CustomIconMetadata["colorMode"] =
    body.colorMode === "custom" ? "custom" : "original";
  if (colorMode === "custom" && !HEX_COLOR_REGEX.test(color)) {
    return NextResponse.json({ error: "Invalid icon color." }, { status: 400 });
  }

  const changes = {
    label: label.slice(0, 100),
    colorMode,
    color: colorMode === "custom" ? color.toUpperCase() : null,
    updatedAt: new Date().toISOString(),
  };
  if (typeof body.id === "string") {
    const previous = await readMetadata(body.id);
    if (!previous) {
      return NextResponse.json(
        { error: "Custom icon not found." },
        { status: 404 }
      );
    }
    return saveIcon({ ...previous, ...changes });
  }

  const sourceFile =
    typeof body.sourceFile === "string" ? path.basename(body.sourceFile) : "";
  const svg = typeof body.svg === "string" ? body.svg : "";

  if (
    !sourceFile.toLowerCase().endsWith(".svg") ||
    svg.length === 0 ||
    svg.length > MAX_SVG_LENGTH ||
    !/<svg[\s>]/i.test(svg)
  ) {
    return NextResponse.json(
      { error: "A valid SVG file and color setting are required." },
      { status: 400 }
    );
  }

  if (/<script[\s>]/i.test(svg) || /\son[a-z]+\s*=/i.test(svg)) {
    return NextResponse.json(
      { error: "Executable SVG content is not allowed." },
      { status: 400 }
    );
  }

  const contentHash = createHash("sha256")
    .update(svg)
    .digest("hex")
    .slice(0, 10);
  const id = `${createSlug(sourceFile)}-${contentHash}`;
  const previous = await readMetadata(id);
  const metadata = {
    id,
    sourceFile,
    svgFile: `${id}.svg`,
    ...changes,
    createdAt: previous?.createdAt ?? changes.updatedAt,
  };

  return saveIcon(metadata, svg);
};
