import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";
import escape from "lodash.escape";

const require = createRequire(import.meta.url);
const logos = new Map(
  Object.values(require("simple-icons")).map((icon) => [icon.slug, icon])
);
const blog = path.resolve(process.argv[2] || "../JungSeong.github.io");
const assets = path.join(blog, "assets/tokyo");
const font = await readFile(path.join(assets, "jersey-10.woff2"), "base64");
const card = require("../data/jungseong-card.json");
const names = {
  "nau-humanoid": "NAU Humanoid",
  mycobot280: "myCobot 280",
  pinky: "Pinky",
  pcl: "PCL",
};
const groups = ["Hardware", "AI", "Software"].map((title) => {
  const badges = card.lines
    .filter((line) => line.subtitle === title)
    .flatMap((line) => line.badges);
  return {
    title,
    badges: badges.map((badge) => {
      const key =
        badge.customIconId?.replace(/-[0-9a-f]{10}$/, "") || badge.icon;
      return { ...badge, key, label: names[key] || badge.label };
    }),
  };
});
const colors = {
  python: ["#68b8f4", "#2267a4"],
  cplusplus: ["#65baff", "#176cb3"],
  latex: ["#59dbc7", "#00756d"],
  pytorch: ["#ff7652", "#d6371a"],
  ubuntu: ["#ff8a49", "#d64a12"],
  ros: ["#ccd8ff", "#2b405e"],
  git: ["#ff705c", "#df371c"],
};

// Preserve the small brand details that would disappear on a 22-pixel grid.
function pixel(key, day, x, y, rgb, hardware, edge) {
  const color = colors[key]?.[Number(day)];
  if (key === "python" && y > 9 + x * 0.04) return day ? "#e49a08" : "#ffce4c";
  if (key === "cplusplus" && x > 12 && x < 21 && y >= 9 && y <= 12)
    return y === 10 || x === 14 || x === 18
      ? day
        ? "#fffdf3"
        : "#1d1420"
      : color;
  if (color) return color;
  let vals = rgb.map((n) => Math.min(Math.round(n / 32) * 32, 255));
  if (!day && Math.max(...vals) < 70) vals = [28, 24, 44];
  if (day && hardware && Math.min(...vals) > 160 && edge)
    vals = [156, 170, 203];
  if (day && key === "pcl") vals = vals.map((n) => Math.floor(n * 0.72));
  return "#" + vals.map((n) => n.toString(16).padStart(2, "0")).join("");
}

async function sprite({ icon, key }, hardware, day) {
  if (key === "latex")
    return {
      size: 24,
      paths:
        '<path fill="' +
        colors.latex[Number(day)] +
        '" d="M0 6h10v3H9V8H6v9h1v1H3v-1h1V8H1v1H0zM7 10h8v3h-1v-1h-4v2h3v2h-3v3h4v-1h1v3H7v-1h1v-9H7zM14 6h4v1h-1v2h1v1h2V8h1V7h-1V6h4v1h-1v2h-1v1h-1v2h-1v1h1v2h1v1h1v1h1v1h-4v-1h1v-1h-1v-2h-2v2h-1v1h1v1h-3v-2h1v-2h1v-2h1v-1h-1V9h-1V8h-1V7h-1Z"/>',
    };
  const source = icon.startsWith("data:image/")
    ? Buffer.from(icon.split(",")[1], "base64")
    : Buffer.from(logos.get(icon).svg);
  const keepPalette = key === "cmake" || key === "opencv";
  const size = keepPalette
    ? 28
    : hardware
    ? 36
    : ["gazebo", "vision", "rl"].includes(key)
    ? 24
    : 22;
  // Disable edge blending only for the pixel grid, keeping the profile SVG smooth.
  const rasterSource = keepPalette
    ? Buffer.from(
        source.toString().replace("<svg ", '<svg shape-rendering="crispEdges" ')
      )
    : source;
  const img = await sharp(rasterSource, { density: 216 })
    .resize(size, size, {
      fit: "contain",
      background: "#00000000",
      kernel: keepPalette ? "nearest" : "lanczos3",
    })
    .ensureAlpha()
    .raw()
    .toBuffer();
  const solid = (x, y) =>
    x >= 0 &&
    x < size &&
    y >= 0 &&
    y < size &&
    img[(y * size + x) * 4 + 3] >= 100;
  const paths = {};
  // Merge runs of identical pixels into short horizontal SVG paths.
  for (let y = 0; y < size; y++) {
    let last = "",
      start = 0;
    for (let x = 0; x <= size; x++) {
      let fill = "";
      if (solid(x, y)) {
        const offset = 4 * (y * size + x);
        const edge =
          !solid(x - 1, y) ||
          !solid(x + 1, y) ||
          !solid(x, y - 1) ||
          !solid(x, y + 1);
        const rgb = img.subarray(offset, offset + 3);
        fill = keepPalette
          ? "#" + rgb.toString("hex")
          : pixel(key, day, x, y, [...rgb], hardware, edge);
      } else if (
        hardware &&
        x < size &&
        (solid(x - 1, y) ||
          solid(x + 1, y) ||
          solid(x, y - 1) ||
          solid(x, y + 1))
      )
        fill = day ? "#514467" : "#241932";
      if (fill === last) continue;
      if (last)
        paths[last] =
          (paths[last] || "") + `M${start} ${y}h${x - start}v1H${start}z`;
      start = x;
      last = fill;
    }
  }
  return {
    size,
    paths: Object.entries(paths)
      .map(([color, d]) => `<path fill="${color}" d="${d}"/>`)
      .join(""),
  };
}

function frame(w, h, day) {
  const [shadow, edge, face, light, shade] = day
    ? ["#e6cdd1", "#b9899b", "#fffdf6", "#fff", "#f0dcd9"]
    : ["#120c1b", "#765274", "#2d1c32", "#513654", "#201427"];
  const cut = (x, y, width, height, fill) =>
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

async function inventory(day) {
  const [paper, ink, line, pink, blue, violet, mint] = day
    ? [
        "#fff7ef",
        "#301f35",
        "#d1b7bb",
        "#a73250",
        "#2a65af",
        "#724ca4",
        "#13766b",
      ]
    : [
        "#1c101f",
        "#fff3e6",
        "#5c4259",
        "#ff94a7",
        "#93baff",
        "#c6a4ff",
        "#74e2cc",
      ];
  const layers = [blue, mint, pink]
    .map(
      (color, i) =>
        `<path transform="translate(0 ${
          8 - i * 4
        })" fill="${color}" stroke="${paper}" stroke-width=".6" d="M1 4h2V3h2V2h2V1h3v1h2v1h2v1h2v1h-2v1h-2v1h-2v1H7V7H5V6H3V5H1z"/>`
    )
    .join("");
  let body = `<view id="stack" viewBox="0 8 36 36"/>
 <g transform="translate(0 8) scale(2)">${layers}</g>
 <text x="47" y="36" font-family="Segoe UI,Arial,sans-serif" font-size="30" font-weight="600">Tech Stack</text>
 <path fill="${line}" d="M0 58h696v1H0z"/>`;
  let y = 98;
  for (const { title, badges } of groups) {
    const hw = title === "Hardware";
    const ai = title === "AI";
    const [w, h, cols, iconSize] = hw
      ? [167, 107, 4, 64]
      : ai
      ? [342, 77, 2, 48]
      : [108, 77, 6, 34];
    const accent = hw ? pink : ai ? violet : mint;
    const ruleStart = ai ? 40 : 107;
    body += `<text x="0" y="${y}" font-size="27" fill="${accent}">${title}</text>
 <path fill="${line}" d="M${ruleStart} ${
      y - 7
    }H684v2H${ruleStart}z"/><path fill="${accent}" d="M690 ${y - 9}h6v6h-6z"/>`;
    y += hw ? 19 : 16;
    for (const [i, badge] of badges.entries()) {
      const x = (i % cols) * (w + 9),
        top = y + Math.floor(i / cols) * (h + 15);
      const { size, paths } = await sprite(badge, hw, day);
      const dot = [pink, blue, violet, mint][i % 4];
      const fontSize = hw ? 24 : ai ? 28 : 21;
      const iconX = ai
        ? (w - iconSize - 16 - badge.label.length * 0.36 * fontSize) / 2
        : (w - iconSize) / 2;
      body += `
 <view id="${title}-${i}" viewBox="${x} ${top} ${w} ${h + 4}"/>
 <g transform="translate(${x} ${top})">
   ${frame(w, h, day)}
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
      }" font-size="${fontSize}" text-anchor="${
        ai ? "start" : "middle"
      }">${escape(badge.label)}</text>
 </g>`;
    }
    y += Math.ceil(badges.length / cols) * (h + 15) + (hw || ai ? 28 : 1);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="696" height="${y}" viewBox="0 0 696 ${y}" fill="${ink}" font-family="Jersey,monospace" role="img">
 <title>Tech Stack</title>
 <style>@font-face{font-family:Jersey;src:url(data:font/woff2;base64,${font}) format("woff2")}path{shape-rendering:crispEdges}</style>
 <rect width="696" height="${y}" fill="${paper}"/>
 ${body}
</svg>\n`;
}

for (const mode of ["dark", "light"]) {
  const svg = await inventory(mode === "light");
  await writeFile(path.join(assets, `tech-stack-${mode}.svg`), svg);
}
const labels = groups.map(({ title, badges }) => ({
  title,
  items: badges.map((b) => b.label),
}));
await writeFile(
  path.join(blog, "_data/tech_stack.json"),
  JSON.stringify(labels, null, 2) + "\n"
);
