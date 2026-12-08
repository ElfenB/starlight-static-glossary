import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/**/*.ts", "!src/**/*.d.ts"],
  unbundle: true,
  platform: "node",
  fixedExtension: false,
  dts: true,
  deps: {
    // Resolved by Vite in the consuming site (virtual modules come from the plugin, CSS is copied below).
    // `hast` is types only: keep it as an import instead of inlining @types/hast.
    neverBundle: [/^virtual:/, /\.css$/, "hast"],
  },
  copy: [{ from: "src/**/*.{astro,css}", flatten: false }],
});
