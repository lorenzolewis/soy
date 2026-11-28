import { name } from "../data/lorenzo";
import { ogSvg, svgToPng } from "../lib/brand-images";

export async function GET() {
  const png = svgToPng(await ogSvg(name, "lorenzo.soy"), 1200);
  return new Response(png, { headers: { "Content-Type": "image/png" } });
}
