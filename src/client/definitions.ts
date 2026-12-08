import config from "virtual:starlight-static-glossary/client-config";
import type { PopoverDefinitions } from "../lib/types.ts";

export type PopoverDefinition = PopoverDefinitions[string];

let definitions: Promise<PopoverDefinitions> | undefined;

/** Fetches all definitions on the first call (not on page load) and reuses them afterwards. */
const loadDefinitions = () =>
  (definitions ??= fetch(config.definitionsUrl).then(
    (response) => response.json() as Promise<PopoverDefinitions>,
  ));

export const getDefinition = async (anchor: string): Promise<PopoverDefinition | undefined> =>
  (await loadDefinitions())[anchor];
