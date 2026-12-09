import type { AstroConfig } from "astro";

const trimSlashes = (path: string) => path.replaceAll(/^\/+|\/+$/g, "");

export const toPagePath = (page = "glossary"): string => trimSlashes(page);

export type GlossaryUrls = {
  definitions: string;
  /** Glossary page of a locale; `localePath` is e.g. `""` for the root locale or `"de"`. */
  page: (localePath: string) => string;
  /** Page path without base and locale, e.g. `"glossary"`. */
  pagePath: string;
};

/** Builds glossary URLs that respect Astro's `base` and `trailingSlash` settings. */
export const createGlossaryUrls = (
  { base, trailingSlash }: Pick<AstroConfig, "base" | "trailingSlash">,
  page?: string,
): GlossaryUrls => {
  const basePath = trimSlashes(base) ? `/${trimSlashes(base)}/` : "/";
  const pagePath = toPagePath(page);

  return {
    definitions: `${basePath}${pagePath}/definitions.json`,
    page: (localePath) => {
      const path = `${basePath}${[trimSlashes(localePath), pagePath].filter(Boolean).join("/")}`;
      return trailingSlash === "never" ? path : `${path}/`;
    },
    pagePath,
  };
};

/** Attributes for a "Learn more" link: external links open in a new tab without sending a referrer. */
export const learnMoreLinkAttributes = (href: string): { rel?: string; target?: string } =>
  /^(https?:)?\/\//i.test(href) ? { rel: "noreferrer", target: "_blank" } : {};
