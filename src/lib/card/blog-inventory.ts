import Card from "@/lib/card/card";
import { isHexColor } from "@/lib/utils/validator";
import { Align, Badge } from "@/types";
import escape from "lodash.escape";
import sprites from "../../../data/blog/sprites.json";
import profile from "../../../data/jungseong-card.json";

type Mode = "dark" | "light";
const originals = new Map(
  profile.lines.flatMap((row) =>
    row.badges.map((badge) => [badge.icon, badge] as const)
  )
);

// Keep the published pixel art when badges move or labels change.
async function sprite(badge: Badge, mode: Mode) {
  const original = originals.get(badge.icon);
  if (original) {
    const key = (original.customIconId ??
      original.icon) as keyof typeof sprites.dark;
    const tile = sprites[mode][key];
    if (tile) {
      const color = badge.color.replace(/^%23/, "#");
      const paths =
        isHexColor(color) && color !== original.color
          ? tile.paths.replace(/fill="[^"]+"/g, `fill="${color}"`)
          : tile.paths;
      return { size: tile.size, paths };
    }
  }
  if (/^data:image\/svg\+xml;base64,[a-zA-Z0-9+/=]+$/.test(badge.icon)) {
    return {
      size: 24,
      paths: `<image width="24" height="24" href="${escape(badge.icon)}"/>`,
    };
  }
  const icons = await import("simple-icons");
  const icon = Object.values(icons).find(
    (item) => "slug" in item && item.slug === badge.icon
  );
  if (!icon || !("path" in icon)) return { size: 24, paths: "" };
  const fill = isHexColor(badge.color) ? badge.color : "#" + icon.hex;
  return { size: 24, paths: `<path fill="${fill}" d="${icon.path}"/>` };
}

function frame(w: number, h: number, day: boolean, face: string) {
  const [shadow, edge, light, shade] = day
    ? ["#e6cdd1", "#b9899b", "#fff", "#f0dcd9"]
    : ["#120c1b", "#765274", "#513654", "#201427"];
  const cut = (
    x: number,
    y: number,
    width: number,
    height: number,
    fill: string
  ) =>
    `<path fill="${fill}" d="M${x + 5} ${y}h${width - 10}v3h3v2h2v${
      height - 10
    }h-2v2h-3v3h-${width - 10}v-3h-3v-2h-2v-${height - 10}h2v-2h3z"/>`;
  return (
    cut(0, 4, w, h, shadow) +
    cut(0, 0, w, h, edge) +
    cut(2, 2, w - 4, h - 4, face) +
    `<path fill="${light}" d="M6 3h${
      w - 12
    }v2H6z"/><path fill="${shade}" d="M5 ${h - 6}h${w - 10}v3H5z"/>`
  );
}

function offset(align: Align, space: number) {
  return align === "left" ? 0 : align === "center" ? space / 2 : space;
}

// Match the named views used by the blog's responsive tile grid.
export async function renderInventory(card: Card, width: number, mode: Mode) {
  const day = mode === "light";
  const {
    backgroundColor: paper,
    titleColor: ink,
    borderColor: line,
    badgeColor,
  } = card.getTheme();
  const [pink, blue, violet, mint] = day
    ? ["#a73250", "#2a65af", "#724ca4", "#13766b"]
    : ["#ff94a7", "#93baff", "#c6a4ff", "#74e2cc"];
  const layers = [blue, mint, pink]
    .map(
      (color, i) =>
        `<path transform="translate(0 ${
          8 - i * 4
        })" fill="${color}" stroke="${paper}" stroke-width=".6" d="M1 4h2V3h2V2h2V1h3v1h2v1h2v1h2v1h-2v1h-2v1h-2v1H7V7H5V6H3V5H1z"/>`
    )
    .join("");
  const title = card.getTitle();
  const titleX = offset(
    card.getTitleAlign(),
    696 - 47 - title.length * card.getFontSize() * 0.5
  );
  let body = card.getHideTitle()
    ? ""
    : `<view id="stack" viewBox="0 8 36 36"/>
 <g transform="translate(${titleX} 8) scale(2)">${layers}</g>
 <text x="${47 + titleX}" y="36" font-family="${escape(
        card.getFontFamily()
      )},Arial,sans-serif" font-size="${card.getFontSize()}" font-weight="${card.getFontWeight()}">${title}</text>
 <path fill="${line}" d="M0 58h696v1H0z"/>`;
  let y = card.getHideTitle() ? 40 : 98;
  let tileIndex = 0;
  const usedViews = new Set<string>();
  for (const [row, badges] of card.getLinesMap()) {
    const section = card.getSubtitle(row);
    const hw = section === "Hardware";
    const ai = section === "AI";
    const [w, h, cols, iconSize] = hw
      ? [167, 107, 4, 64]
      : ai
      ? [342, 77, 2, 48]
      : [108, 77, 6, 34];
    if (card.getSectionLineNumber(row) === 1) {
      tileIndex = 0;
      if (row > 1) y += card.getLineHeight() + 18;
      if (section) {
        const accent =
          card.getSubtitleColor() !== ink
            ? card.getSubtitleColor()
            : hw
            ? pink
            : ai
            ? violet
            : mint;
        const ruleStart = ai ? 40 : Math.min(684, section.length * 11 + 19);
        const x = offset(card.getSubtitleAlign(), 696 - ruleStart);
        body += `<text x="${x}" y="${y}" font-size="${
          card.getSubtitleFontSize() + 7
        }" fill="${accent}">${section}</text>`;
        if (!x)
          body += `<path fill="${line}" d="M${ruleStart} ${
            y - 7
          }H684v2H${ruleStart}z"/><path fill="${accent}" d="M690 ${
            y - 9
          }h6v6h-6z"/>`;
        y += hw ? 19 : 16;
      }
    }
    const gap = card.getGap();
    const count = Math.max(
      1,
      Math.min(cols, Math.floor((696 + gap) / (w + gap)))
    );
    for (const [i, badge] of badges.entries()) {
      const inRow = Math.min(
        count,
        badges.length - Math.floor(i / count) * count
      );
      const x =
        (i % count) * (w + gap) +
        offset(card.getBadgeAlign(), 696 - inRow * w - (inRow - 1) * gap);
      const top = y + Math.floor(i / count) * (h + 15);
      const { size, paths } = await sprite(badge, mode);
      const dot = [pink, blue, violet, mint][tileIndex % 4];
      const fontSize = hw ? 24 : ai ? 28 : 21;
      const iconX = ai
        ? Math.max(
            5,
            (w - iconSize - 16 - badge.label.length * 0.36 * fontSize) / 2
          )
        : (w - iconSize) / 2;
      const id = `${
        section.replace(/[^a-zA-Z0-9_-]/g, "") || "row"
      }-${tileIndex++}`;
      if (!usedViews.has(id))
        body += `<view id="${id}" viewBox="${x} ${top} ${w} ${h + 4}"/>`;
      usedViews.add(id);
      body += `<g transform="translate(${x} ${top})">
        ${frame(w, h, day, badgeColor)}
        ${
          hw
            ? `<path fill="${dot}" d="M11 12h5v5h-5z"/><path fill="${line}" d="M11 18h5v2h-5z"/>`
            : ""
        }
        <svg x="${iconX}" y="${
        ai ? 14 : 9
      }" width="${iconSize}" height="${iconSize}" viewBox="0 0 ${size} ${size}">${paths}</svg>
        <text x="${ai ? iconX + iconSize + 16 : w / 2}" y="${
        ai ? 47 : h - 13
      }" font-size="${fontSize}" text-anchor="${ai ? "start" : "middle"}">${
        badge.label
      }</text>
      </g>`;
    }
    y += Math.max(1, Math.ceil(badges.length / count)) * (h + 15);
  }
  y += 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round(
    (y * width) / 696
  )}" viewBox="0 0 696 ${y}" fill="${ink}" font-family="Jersey,monospace" role="img">
 <title>${title}</title>
 <style>@font-face{font-family:Jersey;src:url(data:font/woff2;base64,${
   sprites.font
 }) format("woff2")}path{shape-rendering:crispEdges}</style>
 <rect width="696" height="${y}" rx="${card.getBorderRadius()}" fill="${paper}" stroke="${
    card.getShowBorder() ? line : "none"
  }"/>
 ${body}
</svg>`;
}
