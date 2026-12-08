import type { Element, ElementContent, Text } from "hast";
import type { HastNode, HastVisitorContext } from "satteri";
import { defineHastPlugin } from "satteri";
import type { TermFinder } from "./matching.ts";
import type { GlossaryEntry } from "./types.ts";

/** Terms are not linked inside these elements: links can't be nested and code/headings should stay verbatim. */
const IGNORED_ELEMENTS = new Set([
  "a",
  "abbr",
  "code",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "pre",
  "script",
  "style",
  "svg",
]);

/** Pages can opt out with `glossary: false` in their frontmatter. */
const isOptedOut = (ctx: HastVisitorContext) => ctx.data.astro?.frontmatter["glossary"] === false;

const isInsideIgnoredElement = (node: Readonly<HastNode>, ctx: HastVisitorContext) => {
  for (
    let parent: Readonly<HastNode> | undefined = ctx.parent(node);
    parent;
    parent = ctx.parent(parent)
  ) {
    const isIgnoredElement = parent.type === "element" && IGNORED_ELEMENTS.has(parent.tagName);
    const isMdxComponent =
      parent.type === "mdxJsxFlowElement" || parent.type === "mdxJsxTextElement";

    if (isIgnoredElement || isMdxComponent) {
      return true;
    }
  }

  return false;
};

const createText = (value: string): Text => ({ type: "text", value });

const createLink = (href: string, label: string): Element => ({
  children: [createText(label)],
  properties: { className: ["static-glossary-term"], href },
  tagName: "a",
  type: "element",
});

type LinkTermsOptions = {
  entries: readonly GlossaryEntry[];
  findTerms: TermFinder;
  /** URL of the glossary page for the document being rendered (depends on its locale). */
  glossaryPageFor: (fileURL: URL | undefined) => string;
};

/**
 * Sätteri hast plugin that links every glossary term in Markdown/MDX content to its glossary entry,
 * e.g. "a content collection" becomes `a <a class="static-glossary-term" href="/glossary/#term-content-collection">content collection</a>`.
 */
export const createLinkTermsPlugin = ({ entries, findTerms, glossaryPageFor }: LinkTermsOptions) =>
  defineHastPlugin({
    // Not read by Sätteri. Astro only re-renders cached pages when its serializable config changes,
    // so exposing the entries here makes glossary edits show up on every page.
    glossary: entries,
    name: "starlight-static-glossary",
    text(node, ctx) {
      const matches = findTerms(node.value);

      if (matches.length === 0 || isOptedOut(ctx) || isInsideIgnoredElement(node, ctx)) {
        return;
      }

      const glossaryPage = glossaryPageFor(ctx.fileURL);
      const replacementNodes: ElementContent[] = [];
      let cursor = 0;

      for (const { end, entry, start } of matches) {
        replacementNodes.push(
          createText(node.value.slice(cursor, start)),
          createLink(`${glossaryPage}#${entry.anchor}`, node.value.slice(start, end)),
        );
        cursor = end;
      }
      replacementNodes.push(createText(node.value.slice(cursor)));

      ctx.replaceNode(node, replacementNodes);
    },
  });
