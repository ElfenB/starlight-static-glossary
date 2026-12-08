// Types for `Astro.locals.t` in the routes. Starlight sites get them from Astro's generated `.astro/` types.
/// <reference path="../node_modules/@astrojs/starlight/dist/global.d.ts" />

declare module "virtual:starlight-static-glossary/page-data" {
  const data: import("./lib/types.ts").GlossaryPageData;
  export default data;
}

declare module "virtual:starlight-static-glossary/client-config" {
  const config: import("./lib/types.ts").GlossaryClientConfig;
  export default config;
}

declare module "*.css";
