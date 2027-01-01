import { INITIAL_CARD } from "@/const/card";
import { presetIcons } from "@/const/card-presets";
import { Card, Line } from "@/types";

const HEX_COLOR_REGEX = /#[a-fA-F0-9]{6}$/;

class CardUrlBuilder {
  private params: URLSearchParams;

  public constructor() {
    this.params = new URLSearchParams();
  }

  public title(title: string) {
    if (title === INITIAL_CARD.title) {
      return this;
    }

    this.params.append("title", title);
    return this;
  }

  public theme(theme: string) {
    if (theme === INITIAL_CARD.theme) {
      return this;
    }

    this.params.append("theme", theme);
    return this;
  }

  public showBorder(showBorder: boolean) {
    if (showBorder === INITIAL_CARD.showBorder) {
      return this;
    }

    this.params.append("showBorder", showBorder ? "true" : "false");
    return this;
  }

  public hideBg(hideBg: boolean) {
    if (hideBg === INITIAL_CARD.hideBg) {
      return this;
    }

    this.params.append("hideBg", hideBg ? "true" : "false");
    return this;
  }

  public hideTitle(hideTitle: boolean) {
    if (hideTitle === INITIAL_CARD.hideTitle) {
      return this;
    }

    this.params.append("hideTitle", hideTitle ? "true" : "false");
    return this;
  }

  public align(align: string) {
    if (align === INITIAL_CARD.align) {
      return this;
    }

    this.params.append("align", align);
    return this;
  }

  public titleAlign(titleAlign: string) {
    if (titleAlign === INITIAL_CARD.titleAlign) {
      return this;
    }

    this.params.append("titleAlign", titleAlign);
    return this;
  }

  public borderRadius(borderRadius: number) {
    if (borderRadius === INITIAL_CARD.borderRadius) {
      return this;
    }

    this.params.append("borderRadius", borderRadius.toString());
    return this;
  }

  public gap(gap: number) {
    if (gap === INITIAL_CARD.gap) {
      return this;
    }

    this.params.append("gap", gap.toString());
    return this;
  }

  public lineHeight(lineHeight: number) {
    if (lineHeight === INITIAL_CARD.lineHeight) {
      return this;
    }

    this.params.append("lineHeight", lineHeight.toString());
    return this;
  }

  public fontSize(fontSize: number) {
    if (fontSize === INITIAL_CARD.fontSize) {
      return this;
    }

    this.params.append("fontSize", fontSize.toString());
    return this;
  }

  public subtitleAlign(subtitleAlign: string) {
    if (subtitleAlign === INITIAL_CARD.subtitleAlign) {
      return this;
    }

    this.params.append("subtitleAlign", subtitleAlign);
    return this;
  }

  public subtitleFontSize(fontSize: number) {
    if (fontSize === INITIAL_CARD.subtitleFontSize) {
      return this;
    }

    this.params.append("subtitleFontSize", fontSize.toString());
    return this;
  }

  public fontWeight(fontWeight: string) {
    if (fontWeight === INITIAL_CARD.fontWeight) {
      return this;
    }

    this.params.append("fontWeight", fontWeight);
    return this;
  }

  public fontFamily(fontFamily: string) {
    if (fontFamily === INITIAL_CARD.fontFamily) {
      return this;
    }

    this.params.append("fontFamily", fontFamily);
    return this;
  }

  public lineCount(lc: number) {
    this.params.append("lineCount", lc.toString());
    return this;
  }

  public width(width: number) {
    if (width === INITIAL_CARD.width) {
      return this;
    }

    this.params.append("width", width.toString());
    return this;
  }

  public backgroundColor(backgroundColor: string | undefined = "") {
    if (HEX_COLOR_REGEX.test(backgroundColor)) {
      this.params.append("bg", backgroundColor);
    }

    return this;
  }

  public badgeColor(badgeColor: string | undefined = "") {
    if (HEX_COLOR_REGEX.test(badgeColor)) {
      this.params.append("badge", badgeColor);
    }

    return this;
  }

  public borderColor(borderColor: string | undefined = "") {
    if (HEX_COLOR_REGEX.test(borderColor)) {
      this.params.append("border", borderColor);
    }

    return this;
  }

  public titleColor(titleColor: string | undefined = "") {
    if (HEX_COLOR_REGEX.test(titleColor)) {
      this.params.append("titleColor", titleColor);
    }

    return this;
  }

  public subtitleColor(subtitleColor: string | undefined = "") {
    if (HEX_COLOR_REGEX.test(subtitleColor)) {
      this.params.append("subtitleColor", subtitleColor);
    }

    return this;
  }

  public lines(lines: Line[]) {
    for (const l of lines) {
      if (l.subtitle.trim().length > 0) {
        this.params.append(`subtitle${l.lineNumber}`, l.subtitle.trim());
      }
      if (l.sectionLineNumber !== 1) {
        this.params.append(
          `sectionLine${l.lineNumber}`,
          l.sectionLineNumber.toString()
        );
      }

      // if the line doesn't contain badges
      if (l.badges.length < 1) {
        continue;
      }

      let line = ``;
      for (const b of l.badges) {
        const color = b.color.replace("#", "");
        const ref = "@" + b.customIconId;
        const icon = presetIcons.get(ref) === b.icon ? ref : b.icon;
        line += `${icon},${b.label},${color};`;
      }

      this.params.append(`line${l.lineNumber}`, line);
    }

    return this;
  }

  public build() {
    const configuredUrl = process.env.NEXT_PUBLIC_CARD_API_URL;
    const baseUrl =
      configuredUrl ??
      (typeof window === "undefined"
        ? "/api/cards"
        : `${window.location.origin}/api/cards`);

    return `${baseUrl}?${this.params.toString()}`;
  }
}

export const generateLink = ({
  title,
  theme,
  align,
  lines,
  showBorder,
  borderRadius,
  fontWeight,
  fontSize,
  subtitleFontSize,
  fontFamily,
  lineHeight,
  gap,
  hideBg,
  hideTitle,
  titleAlign,
  subtitleAlign,
  width,
  backgroundColor,
  badgeColor,
  borderColor,
  titleColor,
  subtitleColor,
}: Card): string => {
  return new CardUrlBuilder()
    .title(title)
    .align(align)
    .titleAlign(titleAlign)
    .subtitleAlign(subtitleAlign)
    .borderRadius(borderRadius)
    .fontFamily(fontFamily)
    .fontSize(fontSize)
    .subtitleFontSize(subtitleFontSize)
    .fontWeight(fontWeight)
    .showBorder(showBorder)
    .lineHeight(lineHeight)
    .lineCount(lines.length)
    .theme(theme)
    .gap(gap)
    .width(width)
    .hideBg(hideBg)
    .hideTitle(hideTitle)
    .backgroundColor(backgroundColor)
    .badgeColor(badgeColor)
    .borderColor(borderColor)
    .titleColor(titleColor)
    .subtitleColor(subtitleColor)
    .lines(lines)
    .build();
};
