import { isSatteriProcessor } from "@astrojs/markdown-satteri";
import type { StarlightPlugin } from "@astrojs/starlight/types";
import { fileURLToPath } from "node:url";
import { loadGlossaryFile } from "./lib/data.ts";
import { getLocales, TRANSLATIONS } from "./lib/i18n.ts";
import { createLinkTermsPlugin } from "./lib/link-terms.ts";
import { createTermFinder, splitDefinition } from "./lib/matching.ts";
import { addGlossaryToSidebar } from "./lib/sidebar.ts";
import type { GlossaryClientConfig, GlossaryPageData } from "./lib/types.ts";
import { createGlossaryUrls, toPagePath } from "./lib/urls.ts";

export type StarlightStaticGlossaryOptions = {
  /** Path of the glossary JSON file, relative to the project root, e.g. `"./src/data/glossary.json"`. */
  data: string;
  /** Path of the generated glossary page (per locale). Default: `"glossary"`. */
  page?: string;
  /** Show each entry's aliases on the glossary page. Default: `true`. */
  showAliases?: boolean;
  /** Add a top-level link to an explicitly configured sidebar. Default: `"end"`; `false` disables it. */
  sidebar?: false | "start" | "end";
};

const NAME = "starlight-static-glossary";
const PAGE_DATA_MODULE = `virtual:${NAME}/page-data`;
const CLIENT_CONFIG_MODULE = `virtual:${NAME}/client-config`;

/**
 * Starlight plugin that links glossary terms in Markdown/MDX content at build time, generates a glossary page
 * and shows a term's definition in a popover on hover or focus.
 */
export default function starlightStaticGlossary(
  options: StarlightStaticGlossaryOptions,
): StarlightPlugin {
  return {
    hooks: {
      "config:setup"({
        absolutePathToLang,
        addIntegration,
        astroConfig,
        config: starlightConfig,
        logger,
        updateConfig: updateStarlightConfig,
        useTranslations,
      }) {
        // CSS imported by the client script only reaches the page in `astro dev`, not in builds.
        updateStarlightConfig({
          customCss: [...(starlightConfig.customCss ?? []), `${NAME}/styles.css`],
        });

        if (options.sidebar !== false && isSatteriProcessor(astroConfig.markdown.processor)) {
          const sidebar = addGlossaryToSidebar(
            starlightConfig,
            options.sidebar,
            options.page,
            (lang) => useTranslations(lang)("starlightStaticGlossary.title"),
          );

          if (sidebar) {
            updateStarlightConfig({ sidebar });
          } else {
            logger.info(
              `Glossary sidebar link not added: define a Starlight sidebar to use the "sidebar" option, or add a manual link to "/${toPagePath(options.page)}/" in a custom sidebar.`,
            );
          }
        }

        addIntegration({
          hooks: {
            "astro:config:setup"({
              addWatchFile,
              config,
              injectRoute,
              injectScript,
              logger,
              updateConfig,
            }) {
              const { processor } = config.markdown;
              if (!isSatteriProcessor(processor)) {
                logger.warn(
                  `Glossary terms won't be linked: the "${processor.name}" Markdown processor is not supported.`,
                );
                return;
              }

              const dataFile = new URL(options.data, config.root);
              const entries = loadGlossaryFile(dataFile);
              const findTerms = createTermFinder(entries);
              const locales = getLocales(starlightConfig);
              const urls = createGlossaryUrls(config, options.page);
              const localePathByLang = new Map(locales.map(({ lang, path }) => [lang, path]));

              processor.options.hastPlugins.push(
                createLinkTermsPlugin({
                  entries,
                  findTerms,
                  glossaryPageFor: (fileURL) =>
                    urls.page(
                      fileURL
                        ? (localePathByLang.get(absolutePathToLang(fileURLToPath(fileURL))) ?? "")
                        : "",
                    ),
                }),
              );

              const pageData: GlossaryPageData = {
                entries: entries.map((entry) => ({
                  ...entry,
                  definition: splitDefinition(entry, findTerms),
                })),
                localeParams: locales.map(({ path }) => path || null),
                showAliases: options.showAliases ?? true,
              };
              const clientConfig: GlossaryClientConfig = {
                definitionsUrl: urls.definitions,
                learnMoreLabels: Object.fromEntries(
                  locales.map(({ lang }) => [
                    lang,
                    useTranslations(lang)("starlightStaticGlossary.learnMore"),
                  ]),
                ),
              };
              const virtualModules: Record<string, unknown> = {
                [CLIENT_CONFIG_MODULE]: clientConfig,
                [PAGE_DATA_MODULE]: pageData,
              };

              injectRoute({
                entrypoint: `${NAME}/routes/Glossary.astro`,
                pattern: `/[...locale]/${urls.pagePath}`,
                prerender: true,
              });
              injectRoute({
                entrypoint: `${NAME}/routes/definitions.json`,
                pattern: `/${urls.pagePath}/definitions.json`,
                prerender: true,
              });
              injectRoute({
                entrypoint: `${NAME}/routes/glossary.md`,
                pattern: `/${urls.pagePath}/glossary.md`,
                prerender: true,
              });
              injectScript("page", `import '${NAME}/client';`);

              // Astro doesn't watch files read by integrations: restart the dev server when the glossary changes.
              const dataPath = fileURLToPath(dataFile);
              addWatchFile(dataFile);

              updateConfig({
                vite: {
                  optimizeDeps: { exclude: [NAME] },
                  plugins: [
                    {
                      load: (id) => {
                        const module = virtualModules[id.slice(1)];
                        return id.startsWith("\0") && module
                          ? `export default ${JSON.stringify(module)};`
                          : undefined;
                      },
                      name: `${NAME}:virtual-modules`,
                      resolveId: (id) => (id in virtualModules ? `\0${id}` : undefined),
                    },
                    {
                      // Vite would reload the browser while Astro is still restarting the server, which fails
                      // with "transport was disconnected". The browser reloads by itself once the restart is done.
                      enforce: "pre",
                      hotUpdate: ({ file }) => (file === dataPath ? [] : undefined),
                      name: `${NAME}:skip-reload-before-restart`,
                    },
                  ],
                  ssr: { noExternal: [NAME] },
                },
              });
            },
          },
          name: NAME,
        });
      },
      "i18n:setup"({ injectTranslations }) {
        injectTranslations(TRANSLATIONS);
      },
    },
    name: NAME,
  };
}
