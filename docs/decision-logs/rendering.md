## 2026-12-29 · Rendering strategies: summary

All built by hand in `apps/ssr-lab` (CSR in `apps/csr-vite`), same `ItemsPage`, same data (50 items, 1.5 s API delay).

### Measured
Throttled = production, Guest window, Slow 4G, CPU 4x, 5 runs, medians. Unthrottled = single reading, local.

| | CSR | SSR | SSG | ISR (STALE/HIT) | Streaming |
| --- | --- | --- | --- | --- | --- |
| TTFB (unthrottled) | 5 ms | 1.67 s | 11 ms | 1–3 ms (MISS 1.5 s) | 3 ms |
| TTFB (throttled) | 0.005 s | 1.52 s | 0.57 s | 0.57 s | 0.57 s |
| FCP | 1.92 s | 2.15 s | 1.20 s | 1.21 s | 1.20 s |
| LCP / list visible | 3.55 s | 2.15 s | 1.20 s | 1.21 s | 1.59 s |
| Buttons work | ≈ 1.92 s | 4.47 s | 3.56 s | 3.54 s | 3.54 s |
| Data freshness | live | live | frozen at build | ≤ one window + one visit old | live |

- ISR's first visit after a server start (MISS) measured like SSR: FCP/LCP 2.2 s, buttons 4.56 s.
  All 5 runs were STALE (runs > 10 s apart): served instantly, refreshed in the background.
- First paint ≈ 1.20 s is the floor in this setup (simulated network + parsing); SSG, ISR and streaming all reach it.
- Buttons ≈ 3.5 s for SSG/ISR/streaming: once HTML arrives early, the rest is JS download (~93 kB) + hydration.
  CSR responds first because its button is created by JS.
- Predictions: SSG LCP earlier than streaming ✔, SSG buttons earlier than SSR ✔,
  ISR warm-up like SSR and the rest like SSG ✔.

### When I'd use each
- **CSR:** interactive apps behind a login (dashboards, editors), where SEO doesn't matter
  and responding fast matters more than the first paint.
- **SSR:** content that must be fresh on every request and visible to search engines,
  when the data is fast. With slow data, the blank tab hurts.
- **SSG:** content that rarely changes (docs, marketing, blog posts). Fastest, but stale until rebuilt.
- **ISR (SSG plus a refresh rule):** like SSG, for content that changes now and then (product pages, listings), without full rebuilds.
- **Streaming:** pages with a slow part. Send the rest immediately; boundary placement decides what waits together.

### Costs I saw myself
- **Hydration gap (SSR):** page looked ready ~2.3 s before clicks worked; clicks in that gap were lost.
- **Mismatch:** anything different between server and browser (e.g. `Math.random()`) breaks hydration.
- **Server data must travel with the page** (`window.__ITEMS__`), escaped against script injection.
- **Build tooling matters:** Node can't import CSS; Vite builds the server code too; CSS file names change
  when entries change.

### My own take (write in your words)
- Which strategy would I pick for a public insurance product page at work, and why?

For a public insurance product page I'd mix strategies by section:
- **Product details, benefits, FAQs → ISR.** Public, so it must be in the HTML for search engines; changes rarely,
  so serving a saved page is fine; a refresh window (e.g. minutes) picks up edits without a rebuild.
  Measured: list visible at 1.2 s vs 2.15 s for SSR.
- **Personalised or live parts (premium quote, user's policy) → streamed or client-rendered**, so a slow API
  doesn't hold back the whole page.
- **Not plain SSR:** with a slow API every visitor waits (blank tab ~1.5 s, buttons at 4.5 s in my test).
- **Not plain SSG:** prices or terms could go stale until the next build.
- Interactivity is about JS size, not the rendering strategy (buttons ≈ 3.5 s for SSG, ISR and streaming).

- **Better: ISR + streaming.** Cached static shell (product details) served instantly; personalised parts
  (quote, policy) streamed into Suspense boundaries per request. Next.js: Partial Prerendering (check status).
  Order: cached shell with fallbacks → streamed parts swap in → hydration makes it interactive.
  My hand-built version can't do this: it caches or streams the whole page, not parts.