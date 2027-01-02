## 2026-12-30 · Next.js app in the monorepo (`apps/next-lab`)

### Setup
- Next.js 16.5.3 (Turbopack, App Router), TypeScript, no Tailwind, `src/`.
- **Cache Components: on.** Newer caching model; basis for a cached shell with streamed parts.
- **React Compiler: off.** Keeps re-render behaviour comparable with my other apps.
- The starter page built as `○ (Static)`: Next chose SSG by itself.

### Wiring into the monorepo
- **Exception:** Next keeps its own `tsconfig.json` (it manages the file).
  Typecheck = `next typegen && tsc --noEmit`, so route types exist on a clean machine.
- Removed its standalone `pnpm-workspace.yaml` and `pnpm-lock.yaml`; moved `allowBuilds`
  (sharp, unrs-resolver: false) to the root file. Pinned TypeScript to 6.0.3 (it had added 5.9.3).
- ESLint: shared `react` config plus ignores for `.next` and `next-env.d.ts`.
  Config is `.mjs` because Next's package isn't `"type": "module"`.
- Turbo `build` outputs include `.next/**` (minus `.next/cache`); second build was FULL TURBO.

### ItemsPage in Next
- **Server Components by default.** `ItemsPage` uses hooks, so importing it into `page.tsx` failed.
  Fix: a small `"use client"` wrapper (`ItemsClient`) in the app; the shared package stays framework-free.
- Data in `useEffect` → HTML had "Loading..." (SSR shell + CSR data), like my first SSR attempt.
- An `async` Server Component fetches first and passes `initialData`. Next sends the props in the RSC payload
  (`self.__next_f`), its version of my `window.__ITEMS__`.

### The build makes me choose
- Uncached fetch outside Suspense → the production build failed with three choices:
  **[stream]** Suspense, **[cache]** `"use cache"`, **[block]** `export const instant = false`.
  The dev server didn't complain; only the build did. I guessed "it will simply render it like SSR". ✘

### SSR: `/items-ssr`
- `instant = false` → `ƒ (Dynamic)`, rendered on every request.

### ISR: `/items-static`, `/items-isr`
- **`"use cache"` alone → `○`, Revalidate 15m, Expire 1y**: ISR with Next's default timings.
  Build took ~1.5 s longer (the API call at build time). Predicted static ✔.
- **`cacheLife({ revalidate: 10, expire: 3600 })` → `○`, 10s / 1h.** After `POST /bump`: first reload after
  the window = old version (refresh starts in the background), next reload = new version.
  Same as my hand-built ISR. Predicted ✔. Cache header: not recorded.
- The dev server skips caching; test ISR with `next build` + `next start`.
- Hand-built ISR needed a cache variable, a `regenerating` guard and a background refresh; Next needs
  `"use cache"` + `cacheLife`. What Next hides: where the cache lives and when it refreshes.

### Build-time data trap
- A build without `mock-api` passed on my laptop only because Next reused the saved result in `.next`.
  After `rm -rf .next` it failed (`ECONNREFUSED`), which is what CI would see.
  Static generation needs its data source at build time.
- **Decision:** CI starts `mock-api` (new `start` script, no watch) and waits for `/health` before building.
  Rejected: not prerendering (loses SSG/ISR) and fake build data (misleading).
- Turborepo can't see the API data, so a local cached build may replay old data. CI always builds fresh.

### Streaming: `/items-stream`
- **Suspense around an async Server Component → `◐ (Partial Prerender)`**: static shell (heading + fallback)
  prerendered at build; the list rendered and streamed per request (fresh data, v2).
  This is the "cached shell + streamed dynamic parts" pattern from my product-page take.
  Predicted "something different: static at build, dynamic streamed" ✔.
- curl showed the same pieces as my hand-built streaming (`<!--$?-->`, `B:0`, hidden `S:0`, `$RC`), plus an
  RSC payload chunk with the list's data for hydration. No `use(promise)`, no data script,
  no separate client entry needed.

### All five strategies in Next
| Next | Symbol | Hand-built |
| --- | --- | --- |
| no data | ○ Static | SSG `/static-items` |
| `instant = false` | ƒ Dynamic | SSR `/items` |
| `"use cache"` (default) | ○ 15m / 1y | ISR with a long window |
| `"use cache"` + `cacheLife({ revalidate: 10 })` | ○ 10s / 1h | ISR `/isr-items` |
| `<Suspense>` + async component | ◐ Partial Prerender | streaming `/stream-items` + static shell |

Next won't build a page with uncached data until I choose one of these.

### Next measured
Production (`next start`), Guest window, Slow 4G, CPU 4x, count 50, delay 1500, 5 runs, medians.

| | Hand-built SSR | Next SSR | Next ISR (cached) | Hand-built streaming | Next streaming (◐) |
| --- | --- | --- | --- | --- | --- |
| TTFB | 1.52 s | 0.57 s | 0.57 s | 0.57 s | 0.57 s |
| FCP | 2.15 s | 1.59 s | 1.38 s | 1.20 s | 1.37 s |
| LCP | 2.15 s | 1.59 s | 1.38 s | 1.59 s (list) | 1.37 s (shell heading)¹ |
| Buttons work | 4.47 s | 3.35 s | 2.68 s | 3.54 s | 2.96 s |
| JS transferred | ≈ 93 kB | 171 kB | 171 kB | ≈ 93 kB | 171 kB |

¹ With the heading moved inside Suspense: LCP 1.66 s (list arrival), 1 run.

**What the numbers show**
- **Next's "blocking" SSR still streams the `<head>` first:** Waiting 566 ms, Content Download 976 ms.
  The browser downloads CSS/JS during the data wait, so LCP and buttons beat my SSR despite ~78 kB more JS.
- **Next streaming, LCP measured the shell.** The large heading in the shell stayed the largest element,
  so LCP never moved to the list. LCP isn't comparable across pages with different shells.
- **Test:** heading moved inside Suspense → FCP 1.34 s, LCP 1.66 s (list arrival, close to my 1.59 s),
  buttons 2.94 s. Confirms the explanation. In a real page I'd keep the heading outside, so users see it at once.
- **Next streaming vs mine:** list appears at about the same time; buttons work ~0.6 s earlier.

**Predictions**
- Next SSR "same or a bit faster": ✔ faster.
- Next streaming "about the same as mine": ✔ roughly (buttons earlier; LCP needed the same shell to compare).

**Measuring mistakes**
- My first "SSR" runs were on `/items-isr`. Check the URL and the document row before recording.
- Claude misread the timeline's "L" marker as LCP; "L" is the load event (CSR numbers came from the
  LCP panel, so they stand).


### Wrap-up: what Next did for me, and what it hides

**Did for me (I wrote all of this by hand in `ssr-lab`)**
| Hand-built | In Next |
| --- | --- |
| Vite server build so Node can load CSS | built in |
| `window.__ITEMS__` data script + escaping | RSC payload, automatic |
| Separate client entry per page + `hydrateRoot` | `"use client"` boundary |
| `prerender.ts` script | automatic at build (`○`) |
| Cache variable, `regenerating` guard, background refresh | `"use cache"` + `cacheLife` |
| `renderToPipeableStream`, data script for streamed parts | `<Suspense>` around an async component |
| Stable CSS/JS file names and links | automatic |

**Added on top**
- Streams the `<head>` even for "blocking" pages, so CSS/JS download during the data wait.
- Static shell + streamed dynamic parts on one page (`◐`), which my hand-built version couldn't do.
- Refuses to build a page with uncached data until I choose stream, cache or block.

**Hides or costs**
- Where the cache lives and when it refreshes: invisible unless I test with `next build` + `next start`.
- Dev server behaves differently from production (skips caching, didn't raise the build error).
- ~78 kB more JS (router + runtime).
- Static pages still need their data source at build time (my `.next` leftover trap).
- Its own `tsconfig`, lint quirks (`.mjs`), and a standalone setup to clean up in a monorepo.

**My take: when I wouldn't use Next**
- Highly interactive apps where SEO and first paint don't matter (dashboards, internal tools, standalone apps):
  React + Vite, with a backend or a service like Firebase/Supabase. My numbers: CSR buttons worked first
  (≈1.92 s) with the least JS (≈93 kB vs 171 kB).
- When static hosting is enough: a Vite build is plain files; Next's SSR/ISR/streaming need a server.
- When a CMS already renders the pages (like **AEM**): React adds interactivity; Next would duplicate it.
- **Use Next for** public pages that need SEO and fast content, mixed strategies per page,
  and small backend routes next to the pages. A real backend stays separate ([NestJS, ADR 0002](../adr/0002-nestjs-over-django.md)).