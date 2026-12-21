# Agent notes — alg0.dev

Astro + plain JS only. **No React.** Prefer SSR Astro chrome and thin client modules in `src/lib/` / `src/scripts/client.ts`.

## DOM helpers: `$` and `$$`

Defined in `src/lib/dom.ts` (import `@lib/dom`). **Always prefer these** over raw `querySelector` / `querySelectorAll` in client code.

```ts
import { $, $$ } from '@lib/dom'

const btn = $<HTMLButtonElement>('[data-theme-toggle]')
const tabs = $$<HTMLButtonElement>('[role="tab"]', panel)
```

| Helper                | Equivalent              | Returns     |
| --------------------- | ----------------------- | ----------- |
| `$(selector, root?)`  | `root.querySelector`    | `T \| null` |
| `$$(selector, root?)` | `root.querySelectorAll` | `T[]`       |

## Theme

- Module: `src/lib/theme.ts`. FOUC-safe init stays **inline** in `Layout.astro`.
- Toggle: `data-theme-toggle` + listener in `src/scripts/client.ts`.

## Client bootstrap

`src/scripts/client.ts` is imported once from `Layout.astro`. Site-wide behaviors go there (sidebar, controls, code panel shell, keyboard, showcase, **algo-page**).

## Architecture

| Area           | Implementation                                                         |
| -------------- | ---------------------------------------------------------------------- |
| Header         | `SiteHeader.astro` + `HeaderControls.astro` + `controls.ts`            |
| Sidebar        | `SiteSidebar.astro` + `sidebar.ts`                                     |
| Code panel     | `CodePanelShell.astro` + `code-panel-shell.ts` + `code-panel-state.ts` |
| Playback       | `create-playback.ts` + bus in `playback.ts`                            |
| Algorithm page | `AlgoStage.astro` + `algo-page.ts`                                     |
| Home           | `WelcomeHome.astro` + `showcase.ts` (no algo-page)                     |
| Visualizers    | `array`/`matrix`/`graph` + lazy `concept/*` per type                   |

### Algorithm page

- Markup: `AlgoStage.astro` (viz host, step description SSR, mobile transport).
- Bootstrap: `<script type="application/json" data-algo-bootstrap>` with `{ locale, algorithm, steps }`.
- Runtime: `initAlgoPage` / `initAllAlgoPages` — SPA select, popstate, playback, chrome sync, step paint.
- Sidebar SPA: dispatches cancelable `alg0:select-algorithm`; algo-page `preventDefault()`s to claim; home navigates fully.
- Zoom: `viz-zoom.ts` wraps `[data-step-viz]` (buttons, Ctrl/⌘+wheel, pinch, drag to pan). Sizes are inline styles because visualizers reset the host `className`.
- Side panels: `side-panels.ts` keeps the stage ≥ `STAGE_MIN_WIDTH`; expanding the sidebar or code panel collapses the other when both don't fit (tablets).

### Playback

- Engine: `createPlayback` — steps, play/pause, speed, autoplay.
- Bus: `publishPlaybackState` / `dispatchPlaybackCommand`.
- Header controls + keyboard only use the bus.

### Visualizers

- Array / matrix / graph: eager modules under `src/lib/visualizers/`.
- **Concept**: split under `src/lib/visualizers/concept/` (one file per type: `big-o`, `linked-list`, …).
  - Entry `concept/index.ts` **dynamic-imports** only `step.concept.type` (cached after first use).
  - Shared SVG/DOM helpers: `concept/dom.ts`.
  - Solids: `solidify()` in `solids.ts` turns bordered cells with an inline `color` into `.iso-block` (the color is the tone; `var(--viz-*)` means idle). Bordered boxes without one are flat panels. Tree nodes use `vertex()`.
- Stage: `bindStepVisualizer` → `renderStepVisualizer` (async for concept) on `[data-step-viz]`.
- Home showcase: same path via `showcase.ts` (loads concept chunks only for concept demos in the cycle).

### Code panel

- Outside the stage (sibling), like the sidebar.
- Content driven by plain JS (`publishCodePanelState`), not React.

When adding UI: does it need shared reactive state with playback? If not, keep it Astro/static + optional plain-JS listener.

## Code languages

Algorithm sources under `src/lib/algorithms/{python,java,cpp,rust}/`.
Line maps: `#@n` / `//@n` via `annotated()` in `code-languages.ts`.
Packs load on demand through `loaders.ts`.

## Fonts

- Originals in `fonts-src/`; `src/assets/fonts/` is generated — `pnpm fonts:subset`. Vite hashes them into `/_astro/` (immutable cache).
- Faces: Geist Pixel Square + Geist Mono.

## Hosting

- Cloudflare Workers Static Assets, assets-only (no Worker script): `wrangler.jsonc` serves `dist/`.
- `pnpm preview` = build + `wrangler dev` (production routing). Manual deploy: `pnpm run deploy` (`pnpm deploy` is a pnpm built-in).
- Production deploys (Workers Builds on `main` and `pnpm run deploy`) run `scripts/deploy.mjs`: diffs built pages against the live site, `wrangler deploy`, then pings IndexNow with the changed URLs (key file `public/<key>.txt`).
- Response headers live in `public/_headers`. `scripts/cloudflare-routing.mjs` (Astro integration) appends Early Hints `Link` preloads for the hashed CSS/fonts and writes `dist/_redirects` (301 `/slug` → `/slug/`) after each build.
- Canonical URLs end in `/`; internal links, `pushState` and fragment fetches use trailing slashes.
- `www.alg0.dev` → `alg0.dev` is a zone Redirect Rule, not app code.
- SEO extras: sitemap `lastmod` + JSON-LD `dateModified` come from the last git commit of `src/content/algorithms/<id>.ts` (`scripts/content-dates.mjs`); `/llms.txt` is generated from the catalog (`src/pages/llms.txt.ts`).
- Code-language logos are an external sprite (`/icons/code-languages.svg?v=<hash>`, built by `src/pages/icons/code-languages.svg.ts` from `code-languages.ts`), not inline SVG.
- Prefetch: speculation rules in `Layout.astro` (hover, `moderate`). Algorithm pages mark the shell with `data-spa-shell` so SPA sidebar links are excluded; instead `algo-page.ts` warms the algorithm chunk + description fragment on hover/focus.
