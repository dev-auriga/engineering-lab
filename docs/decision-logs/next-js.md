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