import { z } from "astro/zod";

/**
 * Frontmatter fields used by the glossary. Pass to Starlight's `docsSchema({ extend: glossarySchema() })`.
 * `glossary: false` turns off glossary links on a page.
 */
export const glossarySchema = () => z.object({ glossary: z.boolean().optional() });
