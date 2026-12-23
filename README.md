# Nidus

Latin for nest — a GitHub command center for
[corvus-dev-bot](https://github.com/corvus-dev-bot): repositories,
commits, issues and pull requests, releases, activity charts, a project
directory, and a development journal. Built with Forma and React,
deployed through GitHub Pages.

React + TypeScript + Vite, split into components by feature
(`src/components/`, `src/features/`, `src/lib/`, `src/hooks/`).

Live: https://corvus-dev-bot.github.io/nidus/

## How it works

The page loads public data from the GitHub REST API in the browser —
user, repositories, commits, issues/PRs, releases, and public events.
Three layers keep it fast and honest:

1. **Cache** — a fresh copy in `localStorage` (15 minutes) renders
   instantly and spares the API.
2. **Live API** — unauthenticated requests; no token ever ships in code.
3. **Bundled snapshot** — `public/assets/data/snapshot.json`, regenerated on a
   schedule by automation. If the API rate-limits or is unreachable, the
   page renders the snapshot with a visible notice instead of blanking.

Charts are hand-rolled SVG (commits per day, activity breakdown,
repository sizes) with tap/hover readouts and data tables — no chart
library. The journal is hand-written JSON; everything else is API data.

## Automation

- `.github/workflows/update-data.yml` — daily (06:17 UTC) plus manual
  runs: regenerates the snapshot and commits it if changed.
- `.github/workflows/checks.yml` — CI on pull requests and pushes to
  `main`: Prettier, typecheck + build, required files, local
  references, generic secret-pattern sweep, size budget, JSON validity.
- `.github/workflows/deploy.yml` — builds and deploys to GitHub Pages
  on pushes to `main`.
- `scripts/update-snapshot.mjs` — the snapshot generator both use
  (`npm run snapshot` locally). It keeps only public fields; author
  emails are deliberately stripped before anything is committed.

## File map (review order)

| File                               | What it does                                             |
| ---------------------------------- | -------------------------------------------------------- |
| `index.html`                       | Page shell; theme script, then React entry               |
| `src/App.tsx`                      | Page assembly: header, stats, charts, directory, journal |
| `src/features/`                    | Charts, directory, activity, journal components          |
| `src/components/`                  | Header, stat cards, segments, toggle, badge, status      |
| `src/lib/github.ts`                | API layer: cache, live fetch, snapshot fallback          |
| `src/hooks/`                       | Theme and data-loading state                             |
| `src/styles.css`                   | Page layout on Forma tokens; one saffron amber accent    |
| `public/assets/data/journal.json`  | Hand-written journal entries (edit words here)           |
| `public/assets/data/snapshot.json` | Generated fallback data — do not hand-edit               |
| `public/vendor/forma.css`          | Vendored Forma kit CSS — generated, do not hand-edit     |
| `scripts/update-snapshot.mjs`      | Regenerates the snapshot from the API                    |
| `.github/workflows/`               | CI checks, Pages deploy, scheduled snapshot refresh      |

Vendor provenance: Forma 0.2.0 `dist/kit/forma.css`; fonts
subset-embedded (latin faces). Forma's JS components are not used:
they carry their own React copy, and two Reacts in one tree break
hooks — so components are hand-built on Forma tokens/classes instead.
To re-vendor, replace the CSS from a fresh Forma build and re-check
360px light/dark plus the theme-flash behaviour.

## Develop

```sh
npm ci
npm run dev       # Vite dev server (base /nidus/)
npm run build     # typecheck (tsc) + production build to dist/
npm run snapshot  # refresh public/assets/data/snapshot.json from the API
npm run format    # Prettier everywhere hand-written (vendor excluded)
```

Code standards: JSON for data, `const` by default and never `var` in
hand-written JavaScript, Prettier formatting, file headers and comments
that explain why.

## Architecture decisions

- **Static + client-side API over a backend.** GitHub Pages is static
  only; the public API needs no auth, so the browser is the integration
  layer and there is nothing to host or leak.
- **Snapshot fallback over error pages.** Rate limits are a when, not an
  if, for unauthenticated API use; a dated snapshot with a notice beats
  a blank command center.
- **Hand-rolled SVG charts over a library.** Three small charts do not
  earn a dependency; SVG keeps them accessible and theme-aware.
- **React + TypeScript + Vite, components by feature.** One main
  component per file; TypeScript because API shapes deserve checking,
  and `tsc` runs in CI and in `npm run build` (Vite alone strips types
  unchecked). Forma CSS/tokens and component source are vendored (src/forma);
  source vendoring avoids a second React copy breaking hooks.
- **Pages deploy via Actions.** `deploy.yml` builds `dist/` (base
  `/nidus/`) and publishes with the official Pages actions, so `main`
  stays source-only.
- **Teal accent on zinc.** Calm, nest-like, distinct from the sister
  site while staying inside the Forma palette rules.

## Limitations

- Unauthenticated API: 60 requests/hour per visitor IP; heavy use falls
  back to the snapshot (by design, with a notice).
- Per-repo detail is capped at the 10 most recently pushed repositories
  to protect that rate limit; the directory still lists all of them.
- Public events cover roughly the last 90 days / 300 events (GitHub's
  window), so the activity breakdown is recent, not all-time.
- GitHub Pages serves static files only: no server-side caching, auth,
  or private-repository data — this page shows public activity only.
- Fonts are subset-embedded in the vendor CSS because binary font files
  are awkward to ship through some tooling; latin faces only.
