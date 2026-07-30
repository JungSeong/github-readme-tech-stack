import CardBuilder from "@/lib/card/card-builder";
import SvgGenerator from "@/lib/card/svg-generator";
import { parseWidth } from "@/lib/utils/validator";
import { Card as CardConfig } from "@/types";
import escape from "lodash.escape";

export const renderCardConfig = async (config: CardConfig) => {
  if (!Array.isArray(config.lines) || config.lines.length < 1) {
    throw new Error("At least one card line is required.");
  }

  const card = new CardBuilder()
    .title(escape(config.title?.toString()))
    .lineCount(config.lines.length.toString())
    .align(config.align?.toString())
    .titleAlign(config.titleAlign?.toString())
    .subtitleAlign(config.subtitleAlign?.toString())
    .border(config.showBorder?.toString())
    .hideTitle(config.hideTitle?.toString())
    .borderRadius(config.borderRadius?.toString())
    .fontWeight(config.fontWeight?.toString())
    .fontSize(config.fontSize?.toString())
    .subtitleFontSize(config.subtitleFontSize?.toString())
    .family(config.fontFamily?.toString())
    .theme(config.theme?.toString())
    .gap(config.gap?.toString())
    .lineHeight(config.lineHeight?.toString())
    .lines((lineNumber, addBadge, setSubtitle, setSectionLineNumber) => {
      const sourceLine =
        config.lines.find((line) => line.lineNumber === lineNumber) ??
        config.lines[lineNumber - 1];

      if (sourceLine === undefined) return;

      setSubtitle(escape(sourceLine.subtitle?.toString()));
      setSectionLineNumber(sourceLine.sectionLineNumber);
      sourceLine.badges.forEach((badge, position) =>
        addBadge({
          ...badge,
          position,
          label: escape(badge.label?.toString()),
        })
      );
    })
    .bgColor(config.backgroundColor)
    .borderColor(config.borderColor)
    .badgeColor(config.badgeColor)
    .titleColor(config.titleColor)
    .subtitleColor(config.subtitleColor)
    .hideBackground(config.hideBg?.toString())
    .build();

  return new SvgGenerator(
    card,
    parseWidth(config.width?.toString())
  ).toString();
};
