import { iconSvg, svgToPng } from "../lib/brand-images";

// iOS rounds the corners itself, so this one is square.
export async function GET() {
  return new Response(svgToPng(await iconSvg(false), 180), { headers: { "Content-Type": "image/png" } });
}
