import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toGlossaryEntries } from "../src/lib/data.ts";
import { createTermFinder, splitDefinition } from "../src/lib/matching.ts";

const glossary = toGlossaryEntries({
  CDN: {
    aliases: ["Content Delivery Network"],
    definition: "CDN stands for Content Delivery Network.",
  },
  CMS: "Content management system.",
  "content collection": "A set of Markdown files, often rendered by a Component.",
  Component: "A reusable piece of UI.",
  "Component Library": "A set of reusable UI pieces.",
});
const findTerms = createTermFinder(glossary);
const found = (text: string) =>
  findTerms(text).map(({ end, entry, start }) => [text.slice(start, end), entry.term]);

describe("createTermFinder", () => {
  it("matches the first letter in either case, the rest case-sensitively", () => {
    assert.deepEqual(found("component and Component"), [
      ["component", "Component"],
      ["Component", "Component"],
    ]);
    assert.deepEqual(found("Content collection"), [["Content collection", "content collection"]]);
    assert.deepEqual(found("COMPONENT, cms, Content Collection"), []);
    assert.deepEqual(found("component library"), [["component", "Component"]]);
  });

  it("matches whole words with an optional plural suffix", () => {
    assert.deepEqual(found("content collections and CMSes, but not CMSX or ACMS"), [
      ["content collections", "content collection"],
      ["CMSes", "CMS"],
    ]);
  });

  it("prefers the longest name and matches across whitespace", () => {
    assert.deepEqual(found("the Component Library and the content\n  collection"), [
      ["Component Library", "Component Library"],
      ["content\n  collection", "content collection"],
    ]);
  });

  it("maps aliases to their entry", () => {
    assert.deepEqual(found("Served from a Content Delivery Network"), [
      ["Content Delivery Network", "CDN"],
    ]);
  });

  it("matches names with regular expression syntax literally", () => {
    const find = createTermFinder(toGlossaryEntries({ "(C++)": "A", "Node.js": "B" }));
    const text = "(C++) runs Node.js, not Nodexjs or (CCC)";

    assert.deepEqual(
      find(text).map(({ end, start }) => text.slice(start, end)),
      ["(C++)", "Node.js"],
    );
  });

  it("rejects names used by two entries", () => {
    const entries = toGlossaryEntries({
      a: { aliases: ["Component"], definition: "A" },
      component: "B",
    });
    assert.throws(
      () => createTermFinder(entries),
      /"component" is used by both "a" and "component"/,
    );
  });
});

describe("splitDefinition", () => {
  it("links mentions of other entries but not the entry itself", () => {
    const cdn = glossary.find(({ term }) => term === "CDN")!;
    assert.deepEqual(splitDefinition(cdn, findTerms), ["CDN stands for Content Delivery Network."]);

    const collection = glossary.find(({ term }) => term === "content collection")!;
    assert.deepEqual(splitDefinition(collection, findTerms), [
      "A set of Markdown files, often rendered by a ",
      { anchor: "term-component", text: "Component" },
      ".",
    ]);
  });
});
