import { renderCardConfig } from "@/lib/card/render-card-config";
import { Card } from "@/types";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

type ExportRequest = {
  fileName?: unknown;
  card?: Card;
};

const normalizeFileName = (value: string) => {
  const name = value
    .replace(/\.svg$/i, "")
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 64);

  // Keep exported SVGs portable even when generated outside Windows.
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(name)) {
    return `${name}-card`;
  }

  return name || "tech-stack-card";
};

export const POST = async (request: Request) => {
  const exportDirectory = process.env.CARD_EXPORT_DIRECTORY;
  const publicBaseUrl = process.env.NEXT_PUBLIC_STATIC_CARD_BASE_URL;

  let body: ExportRequest;
  try {
    body = (await request.json()) as ExportRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid export data." },
      { status: 400 }
    );
  }

  if (
    typeof body?.fileName !== "string" ||
    !Array.isArray(body.card?.lines) ||
    !body.card.lines.length
  ) {
    return NextResponse.json(
      { error: "Invalid export data." },
      { status: 400 }
    );
  }

  try {
    const fileName = `${normalizeFileName(body.fileName)}.svg`;
    const svg = await renderCardConfig(body.card);
    if (!exportDirectory || !publicBaseUrl) {
      return new NextResponse(svg, {
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    }

    const outputDirectory = path.resolve(exportDirectory);
    const outputPath = path.resolve(outputDirectory, fileName);

    if (path.dirname(outputPath) !== outputDirectory) {
      return NextResponse.json(
        { error: "Invalid export path." },
        { status: 400 }
      );
    }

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
