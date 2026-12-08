# Contributing

Thanks for helping! Bug reports, ideas and pull requests are welcome. For larger changes, please open an issue first so we can agree on the approach.

## Setup

You need Node.js 24 or newer. Development uses the version in `.nvmrc` (`nvm use`).

```sh
npm install
```

This installs the plugin and the demo site, and builds the plugin into `dist/`.

## Project layout

| Path                 | Contents                                                                      |
| -------------------- | ----------------------------------------------------------------------------- |
| `src/`               | The plugin. `src/client/` runs in the browser, everything else at build time. |
| `test/`              | Unit tests for the build-time logic.                                          |
| `docs/`              | Demo site, deployed to GitHub Pages. Uses the plugin from `dist/`.            |
| `.github/workflows/` | `ci.yml` (checks and releases), `docs.yml` (demo site deployment).            |

[AGENTS.md](./AGENTS.md) explains the architecture and why things are the way they are.

## Development

Run these in two terminals:

```sh
npm run dev       # rebuilds the plugin on every change
npm run docs:dev  # demo site at http://localhost:4321/starlight-static-glossary/
```

Changes to the browser code (`src/client/`) and the glossary page show up after a reload. After changing build-time code (`src/index.ts`, `src/lib/`), restart `docs:dev`. Editing the demo's glossary (`docs/src/data/glossary.json`) restarts the dev server by itself.

Use the demo site to try your change: hover and focus terms, move into the popover, press Escape, scroll. Add a page or terms to the demo if they help show a new feature.

## Checks

CI runs all of these on every pull request:

```sh
npm run fmt:check   # formatting (Oxfmt); `npm run fmt` fixes it
npm run lint        # linting (Oxlint); `npm run lint:fix` fixes what it can
npm run typecheck
npm test
npm run build
npm run docs:build  # builds the demo site with the plugin
```

`npm run format` formats and fixes lint issues in one go. With the recommended VS Code extension (Oxc), files are formatted on save.

Add a unit test for each behavior change in the build-time logic, and update `README.md` when options or behavior change.

## Commit messages

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). They decide the next version, so pick the type carefully:

| Commit                                                             | Release         |
| ------------------------------------------------------------------ | --------------- |
| `fix: …`                                                           | patch (`0.1.1`) |
| `feat: …`                                                          | minor (`0.2.0`) |
| `feat!: …` or a `BREAKING CHANGE:` footer                          | major (`1.0.0`) |
| `docs:`, `test:`, `ci:`, `build:`, `chore:`, `refactor:`, `style:` | no release      |

Changes that only affect the demo site are `docs:`.

## Releases

Releases are automated with [semantic-release](https://github.com/semantic-release/semantic-release) (configured in `.releaserc.js`). Every push to `main` with a `fix:` or `feat:` commit publishes a new version to npm (with provenance) and creates a git tag and a [GitHub Release](https://github.com/ElfenB/starlight-static-glossary/releases) with generated notes. Pushes to `next` publish prereleases (`x.y.z-next.N`) to the npm dist-tag `next`.

The version in `package.json` is not updated in git; semantic-release sets it only in the published package.

To preview the next release, run the CI workflow manually (_Actions → CI → Run workflow_, "dry run" checked).

## Demo site

Every push to `main` deploys the demo site to <https://elfenb.github.io/starlight-static-glossary/> (`docs.yml`, also available as a manual run). In the repository settings, _Pages → Build and deployment → Source_ must be set to _GitHub Actions_.
