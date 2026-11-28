// Renders the site's icons and share image at build time: satori lays out
// Allo text as SVG paths, resvg turns the SVG into PNG.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { decompress } from "wawoff2";
import { gradientDataUri } from "./gradient-raster";

export const bg = "#0f0f0f";
export const accent = "#ffc0a8";
const fg = "#eaeaea";

// satori reads TTF/OTF/WOFF, so the WOFF2 files are unpacked first.
// Read from the project root: the bundled module no longer sits next to src/.
const fontDir = join(process.cwd(), "src/assets/fonts/allo");
// wawoff2 returns a view into its wasm memory, which the next call reuses,
// so decode one font at a time and copy it out straight away.
async function loadFont(file: string) {
  const ttf = await decompress(await readFile(join(fontDir, file)));
  return ttf.slice().buffer as ArrayBuffer;
}
async function loadFonts() {
  const bold = await loadFont("Allo-Bold-Round100-Display.woff2");
  const text = await loadFont("AlloVariable-400to600-Round0-Text.woff2");
  return [
    { name: "Allo", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Allo", data: text, weight: 400 as const, style: "normal" as const },
  ];
}
const fonts = loadFonts();

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

async function toSvg(node: Node, width: number, height: number) {
  return satori(node as never, { width, height, fonts: await fonts });
}

export function svgToPng(svg: string, width: number) {
  return new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng() as Uint8Array<ArrayBuffer>;
}

/** The "L" monogram: round Allo L in the accent colour on the page background. */
export async function iconSvg(rounded = true) {
  const size = 512;
  return toSvg(
    h(
      "div",
      {
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: bg,
        borderRadius: rounded ? size * 0.22 : 0,
        color: accent,
        fontFamily: "Allo",
        fontWeight: 700,
        fontSize: 400,
        lineHeight: 1,
      },
      "L",
    ),
    size,
    size,
  );
}

/** 1200×630 share image: the page's gradient, the name and the domain. */
export async function ogSvg(name: string, domain: string) {
  return toSvg(
    h(
      "div",
      {
        width: 1200,
        height: 630,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        backgroundColor: bg,
        backgroundImage: `url(${gradientDataUri(1200, 630, bg)})`,
        fontFamily: "Allo",
      },
      [
        h("div", { width: 96, height: 12, background: accent }),
        h("div", { display: "flex", flexDirection: "column", gap: 32 }, [
          h(
            "div",
            { color: fg, fontWeight: 700, fontSize: 144, lineHeight: 1, letterSpacing: "-0.04em" },
            name,
          ),
          h("div", { color: accent, fontWeight: 400, fontSize: 40 }, domain),
        ]),
      ],
    ),
    1200,
    630,
  );
}

/** Wraps PNGs in an ICO container (PNG-compressed entries, Vista+). */
export function pngsToIco(images: { size: number; png: Uint8Array }[]) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(png.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += png.length;
  });
  return new Uint8Array(Buffer.concat([header, ...images.map((i) => i.png)]));
}
