import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

const allo = "./src/assets/fonts/allo";

export default defineConfig({
  site: "https://lorenzo.soy",
  // Writes sitemap-index.xml (linked from public/robots.txt); 404 is left out.
  integrations: [sitemap()],
  fonts: [
    {
      // Allo (https://allo.joshpuckett.me, SIL OFL), cut down with its configurator.
      // Each file has its roundness fixed, so the weight picks the shape:
      // 400–600 is square body text (with arrows), 700 is round headings.
      // To rebuild, open each link, change what you need and replace the file:
      //   square: https://allo.joshpuckett.me/configure/141K58qUiv0UejooJStVCmsO
      //   round:  https://allo.joshpuckett.me/configure/17A6i2C2J2HmJSmqoRXtfxkr
      provider: fontProviders.local(),
      name: "Allo",
      cssVariable: "--font-allo",
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
      options: {
        variants: [
          {
            weight: "400 600",
            style: "normal",
            src: [`${allo}/AlloVariable-400to600-Round0-Text.woff2`],
          },
          {
            weight: 700,
            style: "normal",
            src: [`${allo}/Allo-Bold-Round100-Display.woff2`],
          },
        ],
      },
    },
  ],
});
