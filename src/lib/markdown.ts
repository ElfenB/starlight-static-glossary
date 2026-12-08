import type { GlossaryPageData } from "./types.ts";

export type GlossaryMarkdownLabels = {
  aliases: string;
  learnMore: string;
  title: string;
};

const toPlainText = (definition: GlossaryPageData["entries"][number]["definition"]) =>
  definition.map((segment) => (typeof segment === "string" ? segment : segment.text)).join("");

/**
 * The glossary as a Markdown document for LLMs, e.g. linked from `llms.txt`: one section per entry
 * with its definition, aliases and "Learn more" link. Mentions of other entries stay plain text,
 * as each entry has its own heading in the same document.
 */
export const toGlossaryMarkdown = (
  entries: GlossaryPageData["entries"],
  labels: GlossaryMarkdownLabels,
): string => {
  const sections = entries.map(({ aliases, definition, moreHref, term }) =>
    [
      `## ${term}`,
      toPlainText(definition),
      aliases.length > 0 && `${labels.aliases}: ${aliases.join(", ")}`,
      moreHref && `[${labels.learnMore}](${moreHref})`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  );

  return `${[`# ${labels.title}`, ...sections].join("\n\n")}\n`;
};
