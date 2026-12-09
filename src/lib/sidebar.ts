import type { HookParameters } from "@astrojs/starlight/types";
import { getLocales } from "./i18n.ts";
import { toPagePath } from "./urls.ts";

type SidebarConfig = Pick<
  HookParameters<"config:setup">["config"],
  "defaultLocale" | "locales" | "sidebar"
>;

export const addGlossaryToSidebar = (
  config: SidebarConfig,
  position: "start" | "end" = "end",
  page: string | undefined,
  titleFor: (lang?: string) => string,
): SidebarConfig["sidebar"] => {
  const { sidebar } = config;
  if (!sidebar) return undefined;

  const locales = getLocales(config);
  const defaultPath = config.defaultLocale === "root" ? "" : (config.defaultLocale ?? "");
  const defaultLang = locales.find(({ path }) => path === defaultPath)?.lang;
  const entry = {
    label: titleFor(),
    link: `/${toPagePath(page)}/`,
    translations: Object.fromEntries(
      locales.filter(({ lang }) => lang !== defaultLang).map(({ lang }) => [lang, titleFor(lang)]),
    ),
  };

  return position === "start" ? [entry, ...sidebar] : [...sidebar, entry];
};
