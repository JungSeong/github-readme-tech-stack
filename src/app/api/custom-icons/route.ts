import { createHash } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

const HEX_COLOR_REGEX = /^#[a-fA-F0-9]{6}$/;
const MAX_SVG_LENGTH = 512 * 1024;
const CUSTOM_ICON_DIRECTORY = path.join(process.cwd(), "data", "custom-icons");

type CustomIconRequest = {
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

  const sourceFile =
    typeof body.sourceFile === "string" ? path.basename(body.sourceFile) : "";
  const label = typeof body.label === "string" ? body.label.trim() : "";
  const color = typeof body.color === "string" ? body.color : "";
  const colorMode = body.colorMode === "custom" ? "custom" : "original";
  const svg = typeof body.svg === "string" ? body.svg : "";

  if (
    !sourceFile.toLowerCase().endsWith(".svg") ||
    (colorMode === "custom" && !HEX_COLOR_REGEX.test(color)) ||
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
  const svgFile = `${id}.svg`;
  const metadataFile = `${id}.json`;
  const svgPath = path.join(CUSTOM_ICON_DIRECTORY, svgFile);
  const metadataPath = path.join(CUSTOM_ICON_DIRECTORY, metadataFile);
  const now = new Date().toISOString();

  await mkdir(CUSTOM_ICON_DIRECTORY, { recursive: true });

  let createdAt = now;
  try {
    const previous = JSON.parse(
      await readFile(metadataPath, "utf8")
    ) as CustomIconMetadata;
    createdAt = previous.createdAt;
  } catch {
    // The first save creates both files.
  }

  const metadata: CustomIconMetadata = {
    id,
    sourceFile,
    svgFile,
    label: label.slice(0, 100),
    colorMode,
    color: colorMode === "custom" ? color.toUpperCase() : null,
    createdAt,
    updatedAt: now,
  };

  try {
    await Promise.all([
      writeFile(svgPath, svg, "utf8"),
      writeFile(metadataPath, JSON.stringify(metadata, null, 2), "utf8"),
    ]);
  } catch {
    return NextResponse.json(
      { error: "Unable to save the custom icon locally." },
      { status: 500 }
    );
  }

  return NextResponse.json(metadata);
};
