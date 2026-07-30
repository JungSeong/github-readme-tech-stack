const GRAPHIC_ELEMENTS = new Set([
  "circle",
  "ellipse",
  "path",
  "polygon",
  "polyline",
  "rect",
  "text",
]);

const recolorStyle = (style: string, color: string) =>
  style.replace(
    /(fill|stroke)\s*:\s*(?!none\b)[^;]+/gi,
    (_, property: string) => `${property}:${color}`
  );

export const recolorSvg = (source: string, color: string) => {
  const document = new DOMParser().parseFromString(source, "image/svg+xml");

  if (document.querySelector("parsererror") !== null) {
    throw new Error("Invalid SVG file");
  }

  const elements = [
    document.documentElement,
    ...Array.from(document.documentElement.querySelectorAll("*")),
  ];

  elements.forEach((element) => {
    const fill = element.getAttribute("fill");
    const stroke = element.getAttribute("stroke");

    if (fill !== null && fill.toLowerCase() !== "none") {
      element.setAttribute("fill", color);
    }

    if (stroke !== null && stroke.toLowerCase() !== "none") {
      element.setAttribute("stroke", color);
    }

    const style = element.getAttribute("style");
    if (style !== null) {
      element.setAttribute("style", recolorStyle(style, color));
    }

    if (
      GRAPHIC_ELEMENTS.has(element.localName) &&
      fill === null &&
      stroke === null &&
      style === null
    ) {
      element.setAttribute("fill", color);
    }
  });

  return new XMLSerializer().serializeToString(document.documentElement);
};

export const svgToDataUrl = (source: string) => {
  const bytes = new TextEncoder().encode(source);
  let binary = "";

  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }

  return `data:image/svg+xml;base64,${btoa(binary)}`;
};
