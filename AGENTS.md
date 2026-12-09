# Handover: starlight-static-glossary

Notes for anyone (human or coding agent) continuing work on this package. Usage, options, the glossary file format and the matching rules are documented in `README.md`; the development workflow, checks, commit conventions and releases in `CONTRIBUTING.md`. This file covers what the code can't tell you: why things are the way they are, the project's state and what is still open. Don't repeat details here that the code already shows.

## Commits and releases

- Releases are automated with semantic-release (`.releaserc.js`: `main` for releases, `next` for prereleases; `release` job in `.github/workflows/ci.yml`). Versions come from commit messages, so **always write [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)**. There's deliberately no commit-message linting and no git hooks.
- The annotated tag `v0.1.0` is the starting point: the next `feat:` gives `0.2.0`, a breaking change jumps to `1.0.0` (semantic-release has no special 0.x rules).
- The version in `package.json` is never bumped in git; semantic-release sets it only in the published package. Release notes live in GitHub Releases; `CHANGELOG.md` just points there.
- npm auth uses **trusted publishing** (OIDC, no secret, automatic provenance). npm only allows configuring a trusted publisher once the package exists, so the first version needs a manual `npm publish` or a temporary `NPM_TOKEN` repository secret (granular token; the workflow passes it through). Delete the secret afterwards and restrict token publishing in the package settings.
- Node versions: the project requires ≥ 24 (Astro 7 itself only needs ≥ 22.23). Development and releases use the version in `.nvmrc` because semantic-release 26 needs ≥ 26.13.

## Architecture

Code runs in three places. This split explains most of the structure:

| Where                                     | When                                       | Code                                                 |
| ----------------------------------------- | ------------------------------------------ | ---------------------------------------------------- |
| **Astro config / Node.js** (outside Vite) | Once when `astro dev`/`astro build` starts | `src/index.ts`, `src/lib/`                           |
| **Vite page rendering**                   | Building pages / serving in dev            | `src/routes/` (data via virtual module)              |
| **Browser**                               | Every page view                            | `src/client/` (config via a separate virtual module) |

- Routes and the client script are referenced **by package specifier** in `src/index.ts`, so the `exports` in `package.json` must stay in sync with those strings.
- Source imports use `.ts` extensions so Node can run the tests directly on `src/`; `tsc` only type-checks and the build rewrites the extensions. tsdown's `unbundle` mode mirrors `src/` in `dist/` to keep the export paths simple.
- `docs/` is the demo site, an npm workspace deployed to GitHub Pages (`docs.yml`). It depends on the plugin with `file:..` because npm can't link the root package into a workspace by name. So it uses the built `dist/` and the same hoisted Astro/Starlight copy as the plugin, which avoids the two-copies problem. Its `base` (`/starlight-static-glossary`) exercises the URL handling.
- `.astro` files are not type-checked here. `npm run docs:build` renders them.
- With TypeScript 7.0, tsdown warns that its `tsgo` declaration generator is deprecated. Fixed by TypeScript ≥ 7.1 (still beta on 2026-11-27).

## Design decisions (and why)

- **Build time, not browser:** links are in the static HTML, so they work without JS, cost nothing at runtime and errors fail the build. The competing `starlight-glossary` package marks terms client-side; we chose build time deliberately.
- **Sätteri only:** Astro 7's default Markdown processor; classic remark/rehype plugins don't run under it. Supporting the Unified processor would need a second implementation. With another processor the plugin only logs a warning.
- **Plain-text definitions + `href`:** an earlier version rendered Markdown in definitions, which the user found unintuitive. Links go into `href`; cross-links between terms are still computed without Markdown.
- **Every occurrence is linked:** an explicit user decision (no "first occurrence only" mode yet).
- **Definitions fetched, not inlined:** the popover fetches `definitions.json` once on the first hover. Inlining into every page would bloat the HTML and pollute Pagefind search.
- **Two virtual modules** (page data and client config) so the browser bundle doesn't include all definitions. Keep `src/client/` free of Node imports and of anything that pulls glossary data into it.
- **Per-locale glossary pages, one definitions file:** content links point to the glossary of the document's locale; the popover derives the glossary page from the hovered link, so links inside it stay in the same locale. Definitions themselves aren't translated.
- **Markdown glossary for LLMs** (`/<page>/glossary.md`, always on): `starlight-llms-txt` only renders the `docs` collection, so the injected glossary page never reaches `llms-full.txt`; in its output, term links point to a page the LLM can't see. Users link the Markdown file via its `optionalLinks`. Considered and rejected: appending a glossary section to `llms-full.txt` after the build (couples to another plugin's output), and a `<Glossary />` component for a real docs page (one file per locale, bigger change). Labels come from `locals.t` (Starlight's middleware runs for endpoints too), so the file uses the default locale's language.
- **Popover CSS via Starlight's `customCss`** (`styles.css` export): CSS imported by the injected `page` script only reaches the page in `astro dev`; production builds emit it without linking it. `customCss` also covers the generated glossary page.
- **"Learn more" labels are resolved at config time** with Starlight's `useTranslations`, so user overrides in `src/content/i18n/*.json` apply, and picked in the browser by `<html lang>`.
- **Automatic sidebar entry defaults to the end** (`sidebar: "start"` prepends; `false` disables it). The plugin leaves Starlight's autogenerated sidebar alone. For configured sidebars, it supplies the translated title and plain glossary path; Starlight adds the locale and base and applies the trailing-slash setting.

### Workarounds (keep them)

1. **Cache-buster property on the hast plugin:** without it, glossary edits don't show up on already-rendered pages in `astro dev`.
2. **`addWatchFile` on the data file** and the **`skip-reload-before-restart` Vite plugin:** restart the dev server on glossary changes without Vite reloading the browser mid-restart (`transport was disconnected` error).
3. **`optimizeDeps.exclude` + `ssr.noExternal` for the package:** the client script and the routes import virtual modules, so Vite must not pre-bundle the client and SSR must process the package.

## Verification

1. `npm run typecheck && npm test && npm run build`.
2. `npm run docs:build`, then check `docs/dist/` for `static-glossary-term` links with the `/starlight-static-glossary` base, the glossary page, `glossary/definitions.json`, `glossary/glossary.md`, no links on `examples/opt-out/`, and the popover CSS in a linked stylesheet.
3. In the browser (`npm run docs:dev`, and `npx astro preview` in `docs/` for the production build): hovering or focusing a link opens the popover; moving into it keeps it open; leaving, Escape and scrolling close it. Definitions must load with one request on the first hover and none on page load.
4. When touching URLs or i18n, test the cases the demo doesn't cover with a throwaway site: `base: '/docs'`, `trailingSlash: 'never'`, locales `root` (en) + `de`, `page: 'reference/terms'` and a page with `glossary: false`. Expected: links to `/docs/reference/terms#term-x` and `/docs/de/reference/terms#term-x`, a German page titled "Glossar" with "Mehr erfahren", definitions at `/docs/reference/terms/definitions.json`, a German `/docs/reference/terms/glossary.md` (if `de` is the default locale), no links on the opted-out page.

## Known limitations

- Terms in MDX components and raw HTML are never linked. Opt-out is per page only, not per element.
- Aliases have no anchors or rows of their own on the glossary page.
- Definitions aren't translatable per locale.
- The "first letter case-insensitive" rule only handles single-code-point case mappings (`ß`/`İ` fall back to exact matching).
- A term followed by a hyphen counts as a whole word ("CDN" is linked in "CDN-hosted").
- No popover on touch devices: tapping navigates to the glossary page.
- `build.format: 'file'` hasn't been considered.

## Open tasks / ideas

- Automated checks of the demo build output (verification step 2) and the remaining URL/i18n cases (`trailingSlash`, locales; replaces step 4). Playwright tests for the popover against the demo site.
- Possible features: per-term `caseSensitive`, excluding paths/selectors, letter grouping + table of contents on the glossary page, alias anchors, `firstOnly`, per-locale definition files.
- Work with `starlight-links-validator` without a manual exclude.
- Replace the hand-written regex escaping in `src/lib/matching.ts` with `RegExp.escape` (available since Node 24; needs an `ES2025`/`ESNext` lib in `tsconfig.json`).

## Conventions

- Readable, small, named helpers. Comment only non-obvious "why".
- Keep pure logic (matching, data loading, URLs) free of Astro/Vite specifics and covered by unit tests. Add a test for each behavior change.
- Prefix CSS classes with `static-glossary-` and translation keys with `starlightStaticGlossary.`. Add every new translation key to all languages.
- Update `README.md` when behavior or options change, and this file when a decision, workaround or open task changes.

## Linting and formatting

- After making code changes, run `npx oxlint --fix`, then run `npx oxfmt`.
- Before finishing, run `npx oxlint --deny-warnings --format=agent`.
