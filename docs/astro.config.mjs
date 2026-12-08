import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import starlightStaticGlossary from "starlight-static-glossary";

const repository = "https://github.com/ElfenB/starlight-static-glossary";

export default defineConfig({
  // GitHub Pages serves the site from a subpath, which also exercises the plugin's `base` handling.
  site: "https://elfenb.github.io",
  base: "/starlight-static-glossary",
  integrations: [
    starlight({
      title: "starlight-static-glossary",
      description: "Demo of a Starlight plugin that links glossary terms at build time.",
      social: [{ icon: "github", label: "GitHub", href: repository }],
      editLink: { baseUrl: `${repository}/edit/main/docs/` },
      plugins: [starlightStaticGlossary({ data: "./src/data/glossary.json" })],
      sidebar: [
        { label: "Introduction", slug: "index" },
        {
          label: "Examples",
          items: [
            { label: "Publishing docs", slug: "examples/publishing" },
            { label: "Turning off links", slug: "examples/opt-out" },
          ],
        },
        { label: "Glossary", link: "/glossary/" },
      ],
    }),
  ],
});
