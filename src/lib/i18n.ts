import type { HookParameters } from "@astrojs/starlight/types";

export const TRANSLATIONS = {
  de: {
    "starlightStaticGlossary.aliases": "Auch bekannt als",
    "starlightStaticGlossary.learnMore": "Mehr erfahren",
    "starlightStaticGlossary.title": "Glossar",
  },
  en: {
    "starlightStaticGlossary.aliases": "Also known as",
    "starlightStaticGlossary.learnMore": "Learn more",
    "starlightStaticGlossary.title": "Glossary",
  },
  es: {
    "starlightStaticGlossary.aliases": "También conocido como",
    "starlightStaticGlossary.learnMore": "Más información",
    "starlightStaticGlossary.title": "Glosario",
  },
  fr: {
    "starlightStaticGlossary.aliases": "Également appelé",
    "starlightStaticGlossary.learnMore": "En savoir plus",
    "starlightStaticGlossary.title": "Glossaire",
  },
  it: {
    "starlightStaticGlossary.aliases": "Noto anche come",
    "starlightStaticGlossary.learnMore": "Scopri di più",
    "starlightStaticGlossary.title": "Glossario",
  },
};

declare global {
  namespace StarlightApp {
    type StarlightStaticGlossaryStrings = (typeof TRANSLATIONS)["en"];
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface I18n extends StarlightStaticGlossaryStrings {}
  }
}

export type Locale = {
  lang: string;
  /** Path segment of the locale, e.g. `"de"`; empty for the root locale. */
  path: string;
};

/** The site's locales, as configured in Starlight (a single English root locale by default). */
export const getLocales = ({
  locales,
}: Pick<HookParameters<"config:setup">["config"], "locales">): Locale[] =>
  locales
    ? Object.entries(locales).map(([key, locale]) => ({
        lang: locale?.lang ?? (key === "root" ? "en" : key),
        path: key === "root" ? "" : key,
      }))
    : [{ lang: "en", path: "" }];
