import type { DefinitionSegment, GlossaryEntry } from "./types.ts";

export type TermMatch = { end: number; entry: GlossaryEntry; start: number };
export type TermFinder = (text: string) => TermMatch[];

/** Characters with a special meaning in regular expressions (with the `u` flag). */
const SYNTAX_CHARACTERS = /[$()*+./?[\\\]^{|}]/g;
const escape = (text: string) => text.replaceAll(SYNTAX_CHARACTERS, String.raw`\$&`);

/**
 * The form in which names are compared: whitespace collapsed and the first letter lowercased,
 * so "Component" also matches "component" at the start of a sentence, but "CMS" doesn't match "cms".
 */
export const toMatchKey = (name: string) => {
  const [first = "", ...rest] = name.trim().replaceAll(/\s+/g, " ");
  return first.toLowerCase() + rest.join("");
};

/** Regular expression source matching a name with either case for its first letter. */
const toPattern = (key: string) => {
  const [first = "", ...rest] = key;

  const upper = first.toUpperCase();
  const head = upper !== first && [...upper].length === 1 ? `[${first}${upper}]` : escape(first);

  return (
    head +
    rest
      .join("")
      .split(" ")
      .map(escape)
      .join(String.raw`\s+`)
  );
};

/**
 * Creates a function that finds all glossary terms and aliases in a text: whole words only,
 * with an optional plural suffix ("content collections"). Longer names win over shorter overlapping ones.
 * Throws if two entries share a name.
 */
export const createTermFinder = (entries: readonly GlossaryEntry[]): TermFinder => {
  const entriesByKey = new Map<string, GlossaryEntry>();

  for (const entry of entries) {
    for (const name of [entry.term, ...entry.aliases]) {
      const key = toMatchKey(name);
      const existing = entriesByKey.get(key);

      if (existing && existing !== entry) {
        throw new Error(
          `The glossary name "${name}" is used by both "${existing.term}" and "${entry.term}".`,
        );
      }
      entriesByKey.set(key, entry);
    }
  }

  if (entriesByKey.size === 0) {
    return () => [];
  }

  const alternatives = [...entriesByKey.keys()]
    .toSorted((a, b) => b.length - a.length)
    .map((key) => toPattern(key))
    .join("|");

  const pattern = new RegExp(
    String.raw`(?<![\p{L}\p{N}])(${alternatives})(?:e?s)?(?![\p{L}\p{N}])`,
    "gu",
  );

  return (text) =>
    [...text.matchAll(pattern)].flatMap((match) => {
      const entry = entriesByKey.get(toMatchKey(match[1] ?? ""));
      return entry ? [{ end: match.index + match[0].length, entry, start: match.index }] : [];
    });
};

/** Splits a definition into plain text and mentions of other glossary entries. */
export const splitDefinition = (
  entry: GlossaryEntry,
  findTerms: TermFinder,
): DefinitionSegment[] => {
  const segments: DefinitionSegment[] = [];
  let cursor = 0;

  for (const { end, entry: mentioned, start } of findTerms(entry.definition)) {
    if (mentioned !== entry) {
      segments.push(entry.definition.slice(cursor, start), {
        anchor: mentioned.anchor,
        text: entry.definition.slice(start, end),
      });
      cursor = end;
    }
  }

  segments.push(entry.definition.slice(cursor));

  return segments.filter((segment) => segment !== "");
};
