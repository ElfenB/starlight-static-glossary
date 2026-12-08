import config from "virtual:starlight-static-glossary/client-config";
import type { DefinitionSegment } from "../lib/types.ts";
import { learnMoreLinkAttributes } from "../lib/urls.ts";
import type { PopoverDefinition } from "./definitions.ts";

/**
 * Builds the popover's content: term, definition and an optional "Learn more" link.
 * Uses DOM APIs instead of `innerHTML`, so definitions can't inject markup.
 *
 * `glossaryPage` is the path of the hovered link's glossary page: mentions of other terms
 * link there, so they stay in the same locale.
 */
export const createPopoverContent = (
  { definition, moreHref, term }: PopoverDefinition,
  glossaryPage: string,
) => {
  const content = [
    createParagraph("static-glossary-popover-term", term),
    createParagraph(
      "static-glossary-definition",
      ...definition.map((segment) => createSegment(segment, glossaryPage)),
    ),
  ];
  if (moreHref) {
    const link = createLink(moreHref, learnMoreLabel());
    Object.assign(link, learnMoreLinkAttributes(moreHref));
    content.push(createParagraph("", link));
  }
  return content;
};

const createSegment = (segment: DefinitionSegment, glossaryPage: string) =>
  typeof segment === "string"
    ? segment
    : createLink(`${glossaryPage}#${segment.anchor}`, segment.text, "static-glossary-term");

const createParagraph = (className: string, ...content: (Node | string)[]) => {
  const paragraph = document.createElement("p");
  paragraph.className = className;
  paragraph.append(...content);
  return paragraph;
};

const createLink = (href: string, text: string, className = "") => {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = text;
  link.className = className;
  return link;
};

const learnMoreLabel = () =>
  config.learnMoreLabels[document.documentElement.lang] ??
  Object.values(config.learnMoreLabels)[0] ??
  "Learn more";
