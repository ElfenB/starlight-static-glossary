import type { APIRoute } from "astro";
import pageData from "virtual:starlight-static-glossary/page-data";
import { toGlossaryMarkdown } from "../lib/markdown.ts";

/** The glossary as Markdown for LLMs, in the default locale's language. */
export const GET: APIRoute = ({ locals: { t } }) =>
  new Response(
    toGlossaryMarkdown(pageData.entries, {
      aliases: t("starlightStaticGlossary.aliases"),
      learnMore: t("starlightStaticGlossary.learnMore"),
      title: t("starlightStaticGlossary.title"),
    }),
    { headers: { "Content-Type": "text/markdown; charset=utf-8" } },
  );
