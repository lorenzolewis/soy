// CPU port of the fragment shader in GradientBackground.astro, frozen at
// time 0 with no pointer, so the share image shows the page's opening frame.
// Keep the maths and the defaults below in step with that component.
import { deflateSync } from "node:zlib";

const defaults = {
  colors: ["#fde68a", "#fb923c", "#f43f5e", "#7c3aed"],
  origin: [0.5, -0.1] as const, // "bottom"
  scale: 0.9,
  warp: 0.6,
};

type Vec3 = [number, number, number];

function toOklab(hex: string): Vec3 {
  const n = parseInt(hex.replace("#", ""), 16);
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToSrgb([L, A, B]: Vec3): Vec3 {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960771 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(Math.max(c, 0), 1));
  return lin.map((c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)) as Vec3;
}

// GLSL mod: result takes the sign of the divisor.
const mod = (x: number, y: number) => x - y * Math.floor(x / y);
const fract = (x: number) => x - Math.floor(x);
const perm = (x: number) => mod((x * 34 + 1) * x, 289);

// 2D simplex noise (Ashima / Stefan Gustavson, MIT), as in the shader.
function snoise(vx: number, vy: number) {
  const C = [0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439];
  const s = (vx + vy) * C[1];
  let ix = Math.floor(vx + s), iy = Math.floor(vy + s);
  const t = (ix + iy) * C[0];
  const x0x = vx - ix + t, x0y = vy - iy + t;
  const [i1x, i1y] = x0x > x0y ? [1, 0] : [0, 1];
  const x1x = x0x + C[0] - i1x, x1y = x0y + C[0] - i1y;
  const x2x = x0x + C[2], x2y = x0y + C[2];
  ix = mod(ix, 289); iy = mod(iy, 289);
  const p = [0, i1y, 1].map((o, k) => perm(perm(iy + o) + ix + [0, i1x, 1][k]));
  const pts = [[x0x, x0y], [x1x, x1y], [x2x, x2y]];
  let sum = 0;
  for (let k = 0; k < 3; k++) {
    let m = Math.max(0.5 - (pts[k][0] ** 2 + pts[k][1] ** 2), 0);
    m = m ** 4;
    const x = 2 * fract(p[k] * C[3]) - 1;
    const h = Math.abs(x) - 0.5;
    const a0 = x - Math.floor(x + 0.5);
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    sum += m * (a0 * pts[k][0] + h * pts[k][1]);
  }
  return 130 * sum;
}

/** Renders the background as RGB rows (top row first). */
function render(width: number, height: number, bgHex: string) {
  const pal = defaults.colors.map(toOklab);
  const bg = toOklab(bgHex);
  const span = pal.length - 1;
  const k = Math.min(width, height);
  const cx = (defaults.origin[0] * width) / k, cy = (defaults.origin[1] * height) / k;
  const out = Buffer.alloc((width * 3 + 1) * height);
  for (let row = 0; row < height; row++) {
    out[row * (width * 3 + 1)] = 0; // PNG filter: none
    const fy = height - row - 0.5; // gl_FragCoord has y up
    for (let col = 0; col < width; col++) {
      const px = (col + 0.5) / k, py = fy / k;
      const n = snoise(px * 0.9, py * 0.9) + 0.5 * snoise(px * 1.8, py * 1.8);
      const d = Math.hypot(px - cx, py - cy) + n * defaults.warp * 0.18;
      const x = d / defaults.scale;
      const f = (1 - Math.abs(1 - mod(x, 2))) * span;
      const i = Math.min(Math.floor(f), span - 1);
      const u = fract(f), sm = u * u * (3 - 2 * u);
      const c = pal[i].map((a, j) => a + (pal[i + 1][j] - a) * sm) as Vec3;
      const crest = 0.5 + 0.5 * Math.cos(x * 6.2831 * 1.5 + n * 1.5);
      const e = Math.min(Math.max(d / (1.6 * defaults.scale), 0), 1);
      const fade = 1 - e * e * (3 - 2 * e); // smoothstep(1.6 * scale, 0, d)
      const lift = Math.min(Math.max((0.35 + 0.65 * crest) * fade, 0), 1);
      const lab = c.map((a, j) => bg[j] + (a - bg[j]) * lift) as Vec3;
      lab[0] = Math.min(lab[0], 0.45);
      const rgb = oklabToSrgb(lab);
      const o = row * (width * 3 + 1) + 1 + col * 3;
      for (let j = 0; j < 3; j++) out[o + j] = Math.round(rgb[j] * 255);
    }
  }
  return out;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function chunk(type: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  let crc = 0xffffffff;
  for (const b of body) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
  const len = Buffer.alloc(4), sum = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  sum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([len, body, sum]);
}

/** The page background as a PNG data URI, for use as an image in satori. */
export function gradientDataUri(width: number, height: number, bgHex: string) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(render(width, height, bgHex))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}
