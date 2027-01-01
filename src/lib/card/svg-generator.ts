import { badgeWidth, fetchBadge } from "@/lib/card/badge";
import { renderInventory } from "@/lib/card/blog-inventory";
import Card from "@/lib/card/card";
import { formatHexColor } from "@/lib/utils/format";
import { Align, Badge, TextAnchor } from "@/types";

export default class SvgGenerator {
  private width: number;
  private height: number;
  private card: Card;
  private lineHeight: number;

  public constructor(card: Card, width = 495) {
    this.card = card;
    this.width = width;

    // the height of a badge is 28
    this.lineHeight = this.card.getLineHeight() + 28;
    const subtitlesHeight = Array.from(
      { length: card.getLineCount() },
      (_, index) => this.getSubtitleOffset(index + 1)
    ).reduce((total, height) => total + height, 0);

    // the base (line == 1) height is 82 + fontSize
    // each additional line increases the height by this.lineHeight
    this.height =
      82 +
      this.card.getFontSize() +
      subtitlesHeight +
      (card.getLineCount() - 1) * this.lineHeight;

    this.height -= this.card.getHideTitle() ? 25 : 0;
  }

  /**
   * Generates the SVG card from the Card
   * variable passed in the constructor.
   */
  public toString = async (): Promise<string> => {
    const mode = this.card.getTheme().inventory;
    if (mode) return renderInventory(this.card, this.width, mode);

    const { textTranslateX, textXPercent, textAnchor } = this.getTextAlignment(
      this.card.getTitleAlign()
    );
    const subtitleLabels = Array.from(
      new Set(
        Array.from({ length: this.card.getLineCount() }, (_, index) =>
          this.card.getSubtitle(index + 1).trim()
        ).filter(Boolean)
      )
    );
    const accessibleTitle = [this.card.getTitle(), ...subtitleLabels].join(
      ": "
    );

    return `
      <svg
        width="${this.width}"
        height="${this.height}"
        viewBox="0 0 ${this.width} ${this.height}"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="${accessibleTitle}"
      >
        <title>${accessibleTitle}</title>

        <rect
          x="${this.card.getShowBorder() ? 0.5 : 0}"
          y="${this.card.getShowBorder() ? 0.5 : 0}"
          rx="${this.card.getBorderRadius()}"
          height="${this.height - (this.card.getShowBorder() ? 1 : 0)}"
          stroke="${this.card.getTheme().borderColor}"
          width="${this.width - (this.card.getShowBorder() ? 1 : 0)}"
          fill="${this.card.getTheme().backgroundColor}"
          stroke-opacity="${this.card.getShowBorder() ? 1 : 0}"
        />

        ${
          !this.card.getHideTitle() &&
          `<g transform="translate(${textTranslateX}, ${
            17 + this.card.getFontSize()
          })">
            <text x="${textXPercent}%" y="0" text-anchor="${textAnchor}" class="header">
              ${this.card.getTitle()}
            </text>
          </g>`
        }

        ${await this.generateLines()}

        <style>
          .header {
            font: ${this.card
              .getFontWeight()
              .valueOf()} ${this.card.getFontSize()}px '${this.card.getFontFamily()}', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            fill: ${this.card.getTheme().titleColor};
          }
          .subtitle {
            font: 400 ${this.card.getSubtitleFontSize()}px '${this.card.getFontFamily()}', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            fill: ${this.card.getSubtitleColor()};
            opacity: 0.8;
          }
        </style>
      </svg>`;
  };

  private generateLines = async (): Promise<string> => {
    const promises: Promise<string>[] = [];

    for (const [lineNumber, badge] of this.card.getLinesMap()) {
      promises.push(this.createLine(badge, lineNumber));
    }

    const resolved = await Promise.all(promises);

    return resolved.reduce((res, line) => {
      return (res += line);
    }, "");
  };

  private createLine = async (
    badges: Badge[],
    lineNumber: number
  ): Promise<string> => {
    const subtitle = this.card.getSubtitle(lineNumber).trim();
    const subtitleOffset = this.getSubtitleOffset(lineNumber);
    const lineBaseY = this.getLineBaseY(lineNumber);
    const translateY = lineBaseY + subtitleOffset;
    const { textTranslateX, textXPercent, textAnchor } = this.getTextAlignment(
      this.card.getSubtitleAlign()
    );

    let icons = "";
    let leftPadding = 0;

    for (const badge of badges) {
      const b = await this.createBadge(badge, leftPadding);
      icons += b;
      leftPadding += this.card.getGap() + badgeWidth(b);
    }

    // align: left   ==> x = 25
    // align: center ==> x = width/2 - leftPadding/2 + gap/2
    // align: right  ==> x = width - 25 - leftPadding + gap
    let x = 25;

    switch (this.card.getBadgeAlign()) {
      case "left":
        x = 25;
        break;
      case "center":
        x = this.width / 2 - leftPadding / 2 + this.card.getGap() / 2;
        break;
      case "right":
        x = this.width - 25 - leftPadding + this.card.getGap();
        break;
    }

    return `
      ${
        subtitleOffset > 0
          ? `<g transform="translate(${textTranslateX}, ${translateY})">
              <text x="${textXPercent}%" y="0" text-anchor="${textAnchor}" class="subtitle">
                ${subtitle}
              </text>
            </g>`
          : ""
      }
      <g transform="translate(${x}, ${translateY})">
        ${icons}
      </g>
    `;
  };

  private getSubtitleOffset = (lineNumber: number): number =>
    this.card.getSectionLineNumber(lineNumber) === 1 &&
    this.card.getSubtitle(lineNumber).trim().length > 0
      ? this.card.getSubtitleFontSize() + 6
      : 0;

  private getLineBaseY = (lineNumber: number): number => {
    let y = 17 + this.card.getFontSize() - (this.card.getHideTitle() ? 25 : 0);

    for (let line = 1; line < lineNumber; line++) {
      y += this.lineHeight + this.getSubtitleOffset(line);
    }

    return y;
  };

  private getTextAlignment = (
    align: Align
  ): {
    textTranslateX: number;
    textXPercent: number;
    textAnchor: TextAnchor;
  } => {
    switch (align) {
      case "center":
        return {
          textTranslateX: 0,
          textXPercent: 50,
          textAnchor: "middle",
        };
      case "right":
        return {
          textTranslateX: -25,
          textXPercent: 100,
          textAnchor: "end",
        };
      default:
        return {
          textTranslateX: 25,
          textXPercent: 0,
          textAnchor: "start",
        };
    }
  };

  private createBadge = async (
    badge: Badge,
    leftPadding: number
  ): Promise<string> => {
    const svg = badge.icon.startsWith("data:image")
      ? this.createCustomBadge(badge)
      : await this.fetchShieldsBadge(badge);

    return `
      <g transform="translate(${leftPadding}, 15)">
        ${svg}
      </g>
    `;
  };

  private fetchShieldsBadge = async (badge: Badge): Promise<string> => {
    const badgeColor: string = formatHexColor(this.card.getTheme().badgeColor);
    const logoColor = `&logoColor=${formatHexColor(badge.color)}`;

    const url = `https://img.shields.io/badge/${badge.label}-${badgeColor}.svg?style=for-the-badge&logo=${badge.icon}${logoColor}&logoWidth=16`;

    return fetchBadge(url);
  };

  private createCustomBadge = (badge: Badge): string => {
    const labelWidth = Array.from(badge.label).reduce(
      (width, character) => width + (character.charCodeAt(0) > 255 ? 12 : 7),
      0
    );
    const width = Math.max(54, Math.ceil(labelWidth + 38));
    const backgroundColor = this.card.getTheme().badgeColor;

    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="28" role="img" aria-label="${badge.label}">
        <rect width="${width}" height="28" rx="3" fill="${backgroundColor}" />
        <image href="${badge.icon}" x="7" y="6" width="16" height="16" preserveAspectRatio="xMidYMid meet" />
        <text x="29" y="18" fill="#FFFFFF" font-family="Verdana, Geneva, sans-serif" font-size="11">${badge.label}</text>
      </svg>
    `;
  };
}
