# starlight-static-glossary

A [Starlight](https://starlight.astro.build) plugin for a glossary that links itself.

- **Define terms once** in a JSON file. Wherever a term appears in your Markdown/MDX docs, it's linked to the glossary – no markup needed.
- **Static:** links are added at build time, so they're part of the HTML and work without JavaScript.
- **Popover:** hovering or focusing a link shows the definition, built from a small JSON file fetched on the first hover.
- **Generated glossary page** for every locale of your site, plus a Markdown version for LLMs.
- Respects Astro's `base` and `trailingSlash` settings. Interface text in English, German, French, Spanish and Italian.

Requires Astro 7+ with the default [Sätteri](https://docs.astro.build/en/guides/markdown-content/#markdown-processors) Markdown processor and Starlight 0.43+.

**[Try the demo](https://elfenb.github.io/starlight-static-glossary/)**

![Popover showing the definition of a glossary term](https://raw.githubusercontent.com/ElfenB/starlight-static-glossary/main/docs/screenshot.jpg)

## Setup

```js
// astro.config.mjs
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import starlightStaticGlossary from "starlight-static-glossary";

export default defineConfig({
  integrations: [
    starlight({
      title: "My docs",
      plugins: [starlightStaticGlossary({ data: "./src/data/glossary.json" })],
      sidebar: [
        // …
        { label: "Glossary", link: "/glossary/" },
      ],
    }),
  ],
});
```

## Glossary file

Each key is a term, each value its plain-text definition (a blank line starts a new paragraph). Use an object to add a "Learn more" link (`href`) or other names that link to the same entry (`aliases`):

```json
{
  "CMS": "Content management system: an application for creating and editing website content.",
  "CDN": {
    "definition": "CDN stands for Content Delivery Network, servers around the world that deliver files close to the reader.",
    "href": "https://developer.mozilla.org/en-US/docs/Glossary/CDN",
    "aliases": ["Content Delivery Network"]
  }
}
```

External `href` links (`https://…`) open in a new tab without sending a referrer; links within your site (`/guides/setup/`) open in the same tab.

The file is validated at startup; invalid values and names used by two entries stop the build with an error.

### How terms are matched

- **Case-sensitive, except for the first letter**, so terms at the start of a sentence are found: `Component` matches "Component" and "component", `content collection` matches "Content collection", but `CMS` doesn't match "cms".
- **Whole words only**, with an optional plural suffix: `content collection` matches "content collections", `CMS` doesn't match "CMSX".
- **Longest name first:** "Component Library" is linked as one term, not as "Component".
- **Every occurrence** is linked, except inside links, code, headings and MDX components.
- Glossary terms mentioned in a definition are linked on the glossary page and in the popover.

## Options

| Option        | Default      | Description                                                          |
| ------------- | ------------ | -------------------------------------------------------------------- |
| `data`        | – (required) | Path of the glossary JSON file, relative to the project root.        |
| `page`        | `"glossary"` | Path of the generated glossary page, e.g. `"reference/terms"`.       |
| `showAliases` | `true`       | Show each entry's aliases ("Also known as: …") on the glossary page. |

## Turning off links on a page

Add `glossary: false` to the page's frontmatter. To validate the field, extend Starlight's docs schema:

```ts
// src/content.config.ts
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";
import { glossarySchema } from "starlight-static-glossary/schema";

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: glossarySchema() }),
  }),
};
```

## Translations

The page title, "Also known as" and "Learn more" follow the page's locale. Override them, or add a language, in your [Starlight translation files](https://starlight.astro.build/guides/i18n/#translate-starlights-ui):

```json
{
  "starlightStaticGlossary.title": "Terms",
  "starlightStaticGlossary.aliases": "Also known as",
  "starlightStaticGlossary.learnMore": "Read more"
}
```

Definitions themselves are not translated: all locales use the same glossary file.

## Glossary for LLMs

The glossary is also published as Markdown at `/<page>/glossary.md` (e.g. `/glossary/glossary.md`), in the language of your default locale. LLM tools that read your docs can use it to look up the terms linked in your pages.

[`starlight-llms-txt`](https://github.com/delucis/starlight-llms-txt) only includes your content pages, not the generated glossary page. Link the Markdown glossary from `llms.txt` instead, using your site's full URL (including `base`):

```js
starlightLlmsTxt({
  optionalLinks: [
    {
      label: "Glossary",
      url: "https://example.com/glossary/glossary.md",
      description: "definitions of the terms used in the documentation",
    },
  ],
}),
```

## Notes

- With [`starlight-links-validator`](https://github.com/HiDeoo/starlight-links-validator), exclude glossary links, as the validator only knows content pages: `starlightLinksValidator({ exclude: ['/glossary/**'] })` (adjust for `page`, `base` and locales).
- Changing the glossary file restarts `astro dev` so every page picks up the change.
- The page and its endpoints use `/<page>/`, `/<page>/definitions.json` and `/<page>/glossary.md`; make sure no content page uses the same paths.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the development setup, the demo site and how releases work.

## License

[MIT](./LICENSE)
