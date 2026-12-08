import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toGlossaryEntries } from "../src/lib/data.ts";

describe("toGlossaryEntries", () => {
  it("normalizes values, sorts alphabetically and creates unique anchors", () => {
    assert.deepEqual(
      toGlossaryEntries({
        "Web...API": "Browser interfaces",
        "c++": "A language",
        C: { aliases: ["C language"], definition: "Another language", href: "https://example.com" },
      }),
      [
        {
          aliases: ["C language"],
          anchor: "term-c",
          definition: "Another language",
          moreHref: "https://example.com",
          term: "C",
        },
        { aliases: [], anchor: "term-c-2", definition: "A language", term: "c++" },
        {
          aliases: [],
          anchor: "term-web-api",
          definition: "Browser interfaces",
          term: "Web...API",
        },
      ],
    );
  });

  it("reports invalid entries", () => {
    assert.throws(() => toGlossaryEntries({ API: "" }), /Invalid glossary/);
    assert.throws(
      () => toGlossaryEntries({ API: { definition: "x", link: "y" } }),
      /Invalid glossary/,
    );
  });
});
