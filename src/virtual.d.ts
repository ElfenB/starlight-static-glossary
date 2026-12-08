declare module "virtual:starlight-static-glossary/page-data" {
  const data: import("./lib/types.ts").GlossaryPageData;
  export default data;
}

declare module "virtual:starlight-static-glossary/client-config" {
  const config: import("./lib/types.ts").GlossaryClientConfig;
  export default config;
}

declare module "*.css";
