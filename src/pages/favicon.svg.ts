import { iconSvg } from "../lib/brand-images";

export async function GET() {
  return new Response(await iconSvg(), { headers: { "Content-Type": "image/svg+xml" } });
}
