export type GlossaryEntry = {
  /** Alternative names that link to this entry too, e.g. "Content Delivery Network" for "CDN". */
  aliases: string[];
  /** Id of the entry on the glossary page. */
  anchor: string;
  /** Plain text. Blank lines separate paragraphs. */
  definition: string;
  /** Optional page with more information, shown as "Learn more". */
  moreHref?: string;
  term: string;
};

/** A piece of a definition: plain text, or a mention of another glossary entry. */
export type DefinitionSegment = string | { anchor: string; text: string };

/** Glossary data passed to the glossary page and the definitions endpoint. */
export type GlossaryPageData = {
  entries: (Omit<GlossaryEntry, "definition"> & { definition: DefinitionSegment[] })[];
  /** Route parameter for each locale's glossary page; `null` for the root locale. */
  localeParams: (string | null)[];
  showAliases: boolean;
};

/** Settings passed to the popover script. */
export type GlossaryClientConfig = {
  definitionsUrl: string;
  /** "Learn more" label by language (`<html lang>`). */
  learnMoreLabels: Record<string, string>;
};

/** Response of the definitions endpoint, by anchor. */
export type PopoverDefinitions = Record<
  string,
  Pick<GlossaryPageData["entries"][number], "definition" | "moreHref" | "term">
>;
