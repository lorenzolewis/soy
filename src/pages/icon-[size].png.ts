import type { APIRoute } from "astro";
import { iconSvg, svgToPng } from "../lib/brand-images";

export const sizes = [192, 512];

export function getStaticPaths() {
  return sizes.map((size) => ({ params: { size: String(size) } }));
}

export const GET: APIRoute = async ({ params }) => {
  const png = svgToPng(await iconSvg(), Number(params.size));
  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
