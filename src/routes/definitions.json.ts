import type { APIRoute } from "astro";
import pageData from "virtual:starlight-static-glossary/page-data";
import type { PopoverDefinitions } from "../lib/types.ts";

/** Definitions by anchor, fetched by the popover script on the first hover. */
export const GET: APIRoute = () => {
  const definitions: PopoverDefinitions = Object.fromEntries(
    pageData.entries.map(({ anchor, definition, moreHref, term }) => [
      anchor,
      { definition, moreHref, term },
    ]),
  );

  return Response.json(definitions);
};
