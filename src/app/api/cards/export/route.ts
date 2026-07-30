import { renderCardConfig } from "@/lib/card/render-card-config";
import { Card } from "@/types";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

type ExportRequest = {
  fileName?: unknown;
  card?: unknown;
};

const normalizeFileName = (value: string) => {
  const name = value
    .replace(/\.svg$/i, "")
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 64);

  return name || "tech-stack-card";
};

export const POST = async (request: Request) => {
  const exportDirectory = process.env.CARD_EXPORT_DIRECTORY;
  const publicBaseUrl = process.env.NEXT_PUBLIC_STATIC_CARD_BASE_URL;

  if (!exportDirectory || !publicBaseUrl) {
    return NextResponse.json(
      { error: "Static card export is not configured." },
      { status: 503 }
    );
  }

  let body: ExportRequest;
  try {
    body = (await request.json()) as ExportRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid export data." },
      { status: 400 }
    );
  }

  if (typeof body.fileName !== "string" || typeof body.card !== "object") {
    return NextResponse.json(
      { error: "Invalid export data." },
      { status: 400 }
    );
  }

  try {
    const fileName = `${normalizeFileName(body.fileName)}.svg`;
    const outputDirectory = path.resolve(exportDirectory);
    const outputPath = path.resolve(outputDirectory, fileName);

    if (path.dirname(outputPath) !== outputDirectory) {
      return NextResponse.json(
        { error: "Invalid export path." },
        { status: 400 }
      );
    }

    const svg = await renderCardConfig(body.card as Card);
    await mkdir(outputDirectory, { recursive: true });
    await writeFile(outputPath, svg, "utf8");

    const url = `${publicBaseUrl.replace(/\/$/, "")}/${fileName}`;
    return NextResponse.json({
      fileName,
      outputPath,
      url,
      markdown: `![${fileName.replace(/\.svg$/, "")}](${url})`,
      html: `<img src="${url}" alt="${fileName.replace(/\.svg$/, "")}" />`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to export card.",
      },
      { status: 500 }
    );
  }
};
