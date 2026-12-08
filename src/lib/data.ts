import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "astro/zod";
import type { GlossaryEntry } from "./types.ts";

const nonEmpty = z.string().trim().min(1);

/** Format of the glossary file: term → definition, or term → object with a link and/or aliases. */
const glossaryFileSchema = z.record(
  nonEmpty,
  z.union([
    nonEmpty,
    z.strictObject({
      aliases: z.array(nonEmpty).optional(),
      definition: nonEmpty,
      href: nonEmpty.optional(),
    }),
  ]),
);

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, "-")
    .replaceAll(/^-|-$/g, "");

/** Turns the parsed glossary file into entries sorted alphabetically, with unique anchors. */
export const toGlossaryEntries = (data: unknown, source = "glossary"): GlossaryEntry[] => {
  const result = glossaryFileSchema.safeParse(data);

  if (!result.success) {
    throw new Error(`Invalid ${source}:\n${z.prettifyError(result.error)}`);
  }

  const anchors = new Set<string>();
  const uniqueAnchor = (term: string) => {
    const base = `term-${slugify(term) || "entry"}`;
    let anchor = base;
    for (let index = 2; anchors.has(anchor); index++) {
      anchor = `${base}-${index}`;
    }
    anchors.add(anchor);
    return anchor;
  };

  return Object.entries(result.data)
    .map(([term, value]): GlossaryEntry => {
      const {
        aliases = [],
        definition,
        href,
      } = typeof value === "string" ? { definition: value } : value;
      return {
        aliases,
        anchor: "",
        definition,
        ...(href ? { moreHref: href } : {}),
        term: term.trim(),
      };
    })
    .toSorted((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }))
    .map((entry) => ({ ...entry, anchor: uniqueAnchor(entry.term) }));
};

/** Reads and validates the glossary JSON file. */
export const loadGlossaryFile = (file: URL): GlossaryEntry[] => {
  const path = fileURLToPath(file);
  let data: unknown;

  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`Could not read the glossary file "${path}": ${(error as Error).message}`);
  }

  return toGlossaryEntries(data, `glossary file "${path}"`);
};
