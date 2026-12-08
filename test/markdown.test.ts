import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toGlossaryMarkdown } from "../src/lib/markdown.ts";

const labels = { aliases: "Also known as", learnMore: "Learn more", title: "Glossary" };

describe("toGlossaryMarkdown", () => {
  it("renders one section per entry with aliases, links and plain-text mentions", () => {
    const markdown = toGlossaryMarkdown(
      [
        {
          aliases: ["Content Delivery Network"],
          anchor: "term-cdn",
          definition: ["Servers that deliver a ", { anchor: "term-site", text: "site" }, "."],
          moreHref: "https://example.com/cdn",
          term: "CDN",
        },
        {
          aliases: [],
          anchor: "term-site",
          definition: ["A set of pages.\n\nOr more."],
          term: "site",
        },
      ],
      labels,
    );

    assert.equal(
      markdown,
      [
        "# Glossary",
        "## CDN",
        "Servers that deliver a site.",
        "Also known as: Content Delivery Network",
        "[Learn more](https://example.com/cdn)",
        "## site",
        "A set of pages.\n\nOr more.\n",
      ].join("\n\n"),
    );
  });
});
