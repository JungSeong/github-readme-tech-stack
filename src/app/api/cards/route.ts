import CardBuilder from "@/lib/card/card-builder";
import { renderCardConfig } from "@/lib/card/render-card-config";
import SvgGenerator from "@/lib/card/svg-generator";
import { parseWidth, validateLine } from "@/lib/utils/validator";
import { Card as CardConfig } from "@/types";
import escape from "lodash.escape";
import { NextResponse } from "next/server";

const svgResponse = async (
  card: ReturnType<CardBuilder["build"]>,
  width: number
) =>
  new NextResponse(await new SvgGenerator(card, width).toString(), {
    headers: { "Content-Type": "image/svg+xml" },
  });

export const GET = async (req: Request) => {
  const params = new URL(req.url).searchParams;

  const title = params.get("title");
  const legacySubtitle = params.get("subtitle");
  const lineCount = params.get("lineCount");
  const align = params.get("align");
  const showBorder = params.get("showBorder");
  const borderRadius = params.get("borderRadius");
  const fontWeight = params.get("fontWeight");
  const fontSize = params.get("fontSize");
  const subtitleFontSize = params.get("subtitleFontSize");
  const fontFamily = params.get("fontFamily");
  const theme = params.get("theme");
  const gap = params.get("gap");
  const lineHeight = params.get("lineHeight");
  const width = params.get("width");
  const bg = params.get("bg");
  const border = params.get("border");
  const badge = params.get("badge");
  const titleColor = params.get("titleColor");
  const subtitleColor = params.get("subtitleColor");
  const hideBg = params.get("hideBg");
  const hideTitle = params.get("hideTitle");
  const titleAlign = params.get("titleAlign");
  const subtitleAlign = params.get("subtitleAlign");

  const card = new CardBuilder()
    .title(escape(title?.toString()))
    .lineCount(lineCount?.toString())
    .align(align?.toString())
    .titleAlign(titleAlign?.toString())
    .subtitleAlign(subtitleAlign?.toString())
    .border(showBorder?.toString())
    .hideTitle(hideTitle?.toString())
    .borderRadius(borderRadius?.toString())
    .fontWeight(fontWeight?.toString())
    .fontSize(fontSize?.toString())
    .subtitleFontSize(subtitleFontSize?.toString())
    .family(fontFamily?.toString())
    .theme(theme?.toString())
    .gap(gap?.toString())
    .lineHeight(lineHeight?.toString())
    .lines((line, addBadge, setSubtitle, setSectionLineNumber) => {
      const subtitleParam =
        params.get(`subtitle${line}`) ??
        (line === 1 ? legacySubtitle : undefined);
      setSubtitle(escape(subtitleParam?.toString()));
      setSectionLineNumber(Number(params.get(`sectionLine${line}`) ?? "1"));

      const lineParam = params.get(`line${line}`);
      if (!lineParam) return;

      validateLine(lineParam).forEach((badge) =>
        addBadge({ ...badge, label: escape(badge.label) })
      );
    })
    .bgColor(bg?.toString())
    .borderColor(border?.toString())
    .badgeColor(badge?.toString())
    .titleColor(titleColor?.toString())
    .subtitleColor(subtitleColor?.toString())
    .hideBackground(hideBg?.toString())
    .build();

  return svgResponse(card, parseWidth(width ?? "495"));
};

export const POST = async (req: Request) => {
  let config: CardConfig;

  try {
    config = (await req.json()) as CardConfig;
  } catch {
    return NextResponse.json({ error: "Invalid card data." }, { status: 400 });
  }

  try {
    return new NextResponse(await renderCardConfig(config), {
      headers: { "Content-Type": "image/svg+xml" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to render card.",
      },
      { status: 400 }
    );
  }
};
