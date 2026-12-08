import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createGlossaryUrls, learnMoreLinkAttributes } from "../src/lib/urls.ts";

describe("createGlossaryUrls", () => {
  it("uses the root by default", () => {
    const urls = createGlossaryUrls({ base: "/", trailingSlash: "ignore" }, "glossary");
    assert.equal(urls.page(""), "/glossary/");
    assert.equal(urls.page("de"), "/de/glossary/");
    assert.equal(urls.definitions, "/glossary/definitions.json");
  });

  it("respects base and trailingSlash", () => {
    const urls = createGlossaryUrls({ base: "/docs", trailingSlash: "never" }, "/reference/terms/");
    assert.equal(urls.page(""), "/docs/reference/terms");
    assert.equal(urls.page("fr"), "/docs/fr/reference/terms");
    assert.equal(urls.definitions, "/docs/reference/terms/definitions.json");
  });
});

describe("learnMoreLinkAttributes", () => {
  it("opens external links in a new tab without a referrer", () => {
    const external = { rel: "noreferrer", target: "_blank" };
    assert.deepEqual(learnMoreLinkAttributes("https://example.com/a"), external);
    assert.deepEqual(learnMoreLinkAttributes("HTTP://example.com"), external);
    assert.deepEqual(learnMoreLinkAttributes("//example.com"), external);
  });

  it("keeps links within the site in the same tab", () => {
    assert.deepEqual(learnMoreLinkAttributes("/guides/setup/"), {});
    assert.deepEqual(learnMoreLinkAttributes("guides/setup/"), {});
    assert.deepEqual(learnMoreLinkAttributes("#term-cdn"), {});
  });
});
