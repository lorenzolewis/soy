import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://lorenzo.soy",
  fonts: [
    {
      // Allo (https://allo.joshpuckett.me), from the allo-font package so Renovate
      // keeps it current. The variable file has the ROND (roundness) axis.
      // fontProviders.npm() resolves it but can't read the file:// URL it returns
      // (Astro 7.4), so the local provider points at the package's file.
      provider: fontProviders.local(),
      name: "Allo",
      cssVariable: "--font-allo",
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
      options: {
        variants: [
          {
            weight: "100 900",
            style: "normal",
            src: ["./node_modules/allo-font/fonts/webfonts/AlloVariable.woff2"],
          },
        ],
      },
    },
  ],
});
