import { iconSvg, pngsToIco, svgToPng } from "../lib/brand-images";

export async function GET() {
  const svg = await iconSvg();
  const ico = pngsToIco([16, 32, 48].map((size) => ({ size, png: svgToPng(svg, size) })));
  return new Response(ico, { headers: { "Content-Type": "image/x-icon" } });
}
