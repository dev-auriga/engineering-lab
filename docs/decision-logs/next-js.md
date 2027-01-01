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