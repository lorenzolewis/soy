import { name } from "../data/lorenzo";
import { bg } from "../lib/brand-images";
import { sizes } from "./icon-[size].png";

export function GET() {
  const manifest = {
    name,
    short_name: name,
    start_url: "/",
    display: "standalone",
    background_color: bg,
    theme_color: bg,
    icons: sizes.map((size) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  };
  return new Response(JSON.stringify(manifest), { headers: { "Content-Type": "application/manifest+json" } });
}
