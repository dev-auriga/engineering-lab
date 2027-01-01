## 2026-12-30 · Next.js app in the monorepo (`apps/next-lab`)

- Next.js 16.5.3 (Turbopack, App Router), TypeScript, no Tailwind, `src/`.
  **Cache Components: on** (newer caching model; basis for cached shell + streamed parts).
  React Compiler: off (keep re-render behaviour comparable with my other apps).
- **Exception:** Next keeps its own `tsconfig.json` (it manages the file); typecheck = `next typegen && tsc --noEmit`
  so route types exist on a clean machine.
- Cleaned up standalone leftovers: removed its own `pnpm-workspace.yaml` and `pnpm-lock.yaml`;
  moved `allowBuilds` (sharp, unrs-resolver: false) to the root file. Pinned TypeScript to 6.0.3 (it added 5.9.3).
- ESLint uses the shared `react` config, plus ignores for `.next` and `next-env.d.ts`;
  config is `.mjs` because Next's package isn't `"type": "module"`.
- Turbo `build` outputs now include `.next/**` (minus `.next/cache`): second build FULL TURBO.
- The starter page built as `○ (Static)`: Next chose SSG by itself.


### ItemsPage in Next
- **Server Components by default.** `ItemsPage` uses hooks, so importing it into `page.tsx` failed.
  Fix: a small `"use client"` wrapper (`ItemsClient`) in the app; the shared package stays framework-free.
- Data in `useEffect` → HTML had "Loading..." (SSR shell + CSR data), same as my first SSR attempt.
- `async` Server Component fetches first and passes `initialData`; Next sends the props in the RSC payload
  (`self.__next_f`), its version of my `window.__ITEMS__`.
- **Production build refused to guess:** uncached fetch outside Suspense → error with three choices:
  [stream] Suspense, [cache] `"use cache"`, [block] `export const instant = false`.
  These map to my streaming, SSG/ISR and SSR. Dev server didn't complain; only the build did.
  I guessed "it will simply render it like SSR". ✘
- `instant = false` on `/items-ssr` → `ƒ (Dynamic)`: SSR.

- **`"use cache"` on the fetch → `○ (Static)`, Revalidate 15m, Expire 1y.** That's ISR with Next's default
  timings: stale page served after 15 min while it re-renders in the background. Build took ~1.5 s longer
  (the API call at build time). Predicted static ✔.
- **Build-time data trap:** a build without `mock-api` passed on my laptop only because Next reused the saved
  result in `.next`. After `rm -rf .next` it failed (`ECONNREFUSED`), which is what CI would see.
  Static generation needs its data source at build time.
- **Decision:** CI starts `mock-api` (new `start` script, no watch) and waits for `/health` before building.
  Rejected: not prerendering (loses SSG/ISR) and fake build data (misleading).
- Turborepo can't see the API data, so a local cached build may replay old data. CI always builds fresh.

- **`cacheLife({ revalidate: 10, expire: 3600 })` → `○`, 10s / 1h** (`/items-isr`).
  Test after `POST /bump`: first reload after the window = old version (stale, refresh starts in the background),
  next reload = new version. Same as my hand-built ISR. Predicted ✔.
  Cache header seen: ... (e.g. `x-nextjs-cache: STALE` / `HIT`).
- Dev server skips caching; ISR must be tested with `next build` + `next start`.
- Hand-built ISR needed a cache variable, a `regenerating` guard and a background refresh;
  Next needs `"use cache"` + `cacheLife`. What Next hides: where the cache lives and when it refreshes.