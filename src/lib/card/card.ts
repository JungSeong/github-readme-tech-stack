import { getThemeByName } from "@/const/themes";
import { Align, Badge, FontWeight, Theme } from "@/types";

export default class Card {
  private title: string;
  private lineCount: number;
  private theme: Theme;
  private badgeAlign: Align;
  private titleAlign: Align;
  private subtitleAlign: Align;
  private showBorder: boolean;
  private borderRadius: number;
  private fontWeight: FontWeight;
  private fontSize: number;
  private subtitleFontSize: number;
  private subtitleColor?: string;
  private fontFamily: string;
  private gap: number;
  private lineHeight: number;
  private hideTitle: boolean;

  private lines: Map<number, Badge[]>;
  private subtitles: Map<number, string>;
  private sectionLineNumbers: Map<number, number>;

  public constructor() {
    this.title = "My Tech Stack";
    this.theme = getThemeByName("github_dark");
    this.badgeAlign = "left";
    this.titleAlign = "left";
    this.subtitleAlign = "left";
    this.showBorder = true;
    this.borderRadius = 4.5;
    this.fontWeight = FontWeight.SEMIBOLD;
    this.fontSize = 18;
    this.subtitleFontSize = 13;
    this.fontFamily = "Segoe UI";
    this.gap = 10;
    this.lineHeight = 7;
    this.hideTitle = false;

    this.lineCount = 1;
    this.lines = new Map<number, Badge[]>();
    this.subtitles = new Map<number, string>();
    this.sectionLineNumbers = new Map<number, number>();
    this.lines.set(1, []);
    this.subtitles.set(1, "");
    this.sectionLineNumbers.set(1, 1);
  }

  public getLineCount = (): number => this.lineCount;

  public setLineCount = (lineCount: number): void => {
    this.lineCount = lineCount;

    for (let i = 1; i <= lineCount; i++) {
      if (!this.lines.has(i)) {
        this.lines.set(i, []);
      }
      if (!this.subtitles.has(i)) {
        this.subtitles.set(i, "");
      }
      if (!this.sectionLineNumbers.has(i)) {
        this.sectionLineNumbers.set(i, 1);
      }
    }
  };

  public getTheme = (): Theme => this.theme;

  public setTheme = (theme: Theme): void => {
    this.theme = theme;
  };

  public getTitle = (): string => this.title;

  public setTitle = (title: string): void => {
    this.title = title;
  };

  public getSubtitle = (lineNumber: number): string =>
    this.subtitles.get(lineNumber) ?? "";

  public setSubtitle = (lineNumber: number, subtitle: string): void => {
    this.subtitles.set(lineNumber, subtitle);
  };

  public getSectionLineNumber = (lineNumber: number): number =>
    this.sectionLineNumbers.get(lineNumber) ?? 1;

  public setSectionLineNumber = (
    lineNumber: number,
    sectionLineNumber: number
  ): void => {
    this.sectionLineNumbers.set(lineNumber, sectionLineNumber);
  };

  public getLinesMap = (): Map<number, Badge[]> => this.lines;

  public getLineBadges = (lineCount: number): Badge[] =>
    this.lines.get(lineCount) || [];

  public addBadge = (lineCount: number, badge: Badge): void => {
    const lineValue = this.lines.get(lineCount) || [];
    lineValue.push(badge);

    this.lines.set(lineCount, lineValue);
  };

  public getBadgeAlign = (): Align => this.badgeAlign;

  public setBadgeAlign = (badgeAlign: Align): void => {
    this.badgeAlign = badgeAlign;
  };

  public getTitleAlign = (): Align => this.titleAlign;

  public setTitleAlign = (titleAlign: Align): void => {
    this.titleAlign = titleAlign;
  };

  public getSubtitleAlign = (): Align => this.subtitleAlign;

  public setSubtitleAlign = (subtitleAlign: Align): void => {
    this.subtitleAlign = subtitleAlign;
  };

  public getShowBorder = (): boolean => this.showBorder;

  public setShowBorder = (showBorder: boolean): void => {
    this.showBorder = showBorder;
  };

  public getBorderRadius = (): number => this.borderRadius;

  public setBorderRadius = (borderRadius: number): void => {
    this.borderRadius = borderRadius;
  };

  public getFontWeight = (): FontWeight => this.fontWeight;

  public setFontWeight = (weight: string): void => {
    switch (weight.toLowerCase().trim()) {
      case "thin":
        this.fontWeight = FontWeight.THIN;
        break;
      case "bold":
        this.fontWeight = FontWeight.BOLD;
        break;
      case "normal":
        this.fontWeight = FontWeight.NORMAL;
        break;
    }
  };

  public getFontSize = (): number => this.fontSize;

  public setFontSize = (fontSize: number): void => {
    this.fontSize = fontSize;
  };

  public getSubtitleFontSize = (): number => this.subtitleFontSize;

  public setSubtitleFontSize = (fontSize: number): void => {
    this.subtitleFontSize = fontSize;
  };

  public getSubtitleColor = (): string =>
    this.subtitleColor ?? this.theme.titleColor;

  public setSubtitleColor = (color: string): void => {
    this.subtitleColor = color;
  };

  public getFontFamily = (): string => this.fontFamily;

  public setFontFamily = (fontFamily: string): void => {
    this.fontFamily = fontFamily;
  };

  public getGap = (): number => this.gap;

  public setGap = (gap: number): void => {
    this.gap = gap;
  };

  public getLineHeight = (): number => this.lineHeight;

  public setLineHeight = (lineHeight: number): void => {
    this.lineHeight = lineHeight;
  };

  public getHideTitle = (): boolean => this.hideTitle;

  public setHideTitle = (hideTitle: boolean): void => {
    this.hideTitle = hideTitle;
  };
}
