## 2026-12-19 · Manual SSR, part 1: server HTML and hydration

- **SSR sends HTML, not behaviour.** `renderToString` returns a string. A button shows up, but its
  `onClick` doesn't work until JavaScript loads. (I predicted the click would work. It didn't.)
- **Hydration** = the browser loads the same `App` as JavaScript, and `hydrateRoot` attaches handlers to the
  HTML already on the page. `createRoot` (CSR) builds everything from scratch instead.
- **Empty console after hydration** = server HTML and client render matched.
- **Decision:** SSR lives in `apps/ssr-lab` inside the monorepo, so CI covers it and it can reuse
  `contracts` and `feature-items`. Client bundle has a fixed name (`client.js`) for now; revisit when caching matters.
- Client bundle: 68.4 kB gzip (mostly React).
- **Hydration mismatch:** `Math.random()` in a component gave the server and browser different text →
  React error #418, the server HTML for that part was thrown away and re-rendered in the browser.
  ESLint (react-hooks) flagged it before it even ran.
- **Fix:** the server creates the value once, renders with it, and sends it in the page
  (`window.__INITIAL__`). The browser hydrates with the same value. Same pattern will carry the items data.


## 2026-12-24 · Manual SSR, part 2: real data on the server

- **Node can't import CSS.** `ItemsPage.module.css` crashed `tsx` (`ERR_UNKNOWN_FILE_EXTENSION`).
  CSS modules are a bundler feature, so Vite builds the server code too
  (`vite build --ssr` → `dist/server/entry-server.js`), and `server.tsx` imports the built file.
- **`useEffect` never runs on the server**, so the first render was stuck at "Loading...".
  Fix: the server fetches first and passes `initialData`; `ItemsPage` skips its fetch when it has data.
- **SSR moves the data wait instead of removing it:** TTFB 5 ms (CSR) → 1.67 s (SSR)
  = 1.5 s data delay + fetch + render. I guessed 3 s. The user sees a blank tab, then the full list at once.
- **Cost of the untyped import:** the `as` line in `server.tsx` must be updated by hand
  when `entry-server.tsx` changes.
- **Not done yet:** `/items` has no CSS and no client JavaScript, so it's unstyled and its buttons don't work.
- **Hydrated `/items`:** server embeds the data (`window.__ITEMS__`, `<` escaped against script injection),
  `entry-items.tsx` hydrates `ItemsPage` with it. Buttons work, no mismatch.
  - **CSS on `/items`:** linked `items.css` (fixed name). It holds only `ItemsPage.module.css`;
  the dark theme and centring come from csr-vite's own global CSS, so the SSR page looks plainer.
  Feature styles travel with the feature; page-wide styles stay in the app.
- **Shared chunk:** with two client entries, Vite split React into `assets/jsx-runtime-*.js` (68.3 kB gzip).
  `/items` downloads items.js 24.8 + shared 68.3 ≈ 93 kB gzip, about the same as CSR (92.9 kB).

### SSR vs CSR, measured (production, Guest window, Slow 4G, CPU 4x Down, count 50, delay 1500, 5 runs, medians)
| | CSR | SSR |
| --- | --- | --- |
| TTFB | 0.005 s | 1.52 s |
| FCP | 1.92 s | 2.15 s |
| LCP / list visible | 3.55 s | 2.15 s |
| Buttons work | ≈ 1.92 s | 4.47 s (hydration done) |

- Predicted SSR's LCP would be earlier: ✔ (1.4 s earlier).
- **Hydration gap:** about 2.3 s where the page looks ready but clicks do nothing
  (JS download ≈ 93 kB gzip on Slow 4G + hydration under CPU 4x).
- SSR wins on seeing content; CSR wins on responding. Neither wins outright.
- Server runs with `NODE_ENV=production` (`pnpm start`) to match the CSR production build.


- **Felt the gap:** clicked many times as soon as the list appeared; the button still showed 0.
  Clicks before hydration are lost, not queued.


## 2026-12-26 · SSG: render once at build time

- `prerender.ts` fetches the data once, renders with the same `renderItems`, and writes `dist/static/items.html`.
  The 1.5 s data wait moved from every request to one moment at build time.
- Uses `parse` (not `safeParse`): bad data at build time is a bug, so the build should stop.
- **TTFB: SSR 1.52 s → SSG ≈ 11 ms** (just a file read). I guessed "somewhere in between".
- **Stale data:** after `POST /bump`, SSR showed v1, SSG still showed v0 until I prerender again. Predicted ✔.
- `prerender` needs `mock-api` running, so it's a separate script, not part of `pnpm build` (CI has no API).

## 2026-12-28 · ISR: my own cache with a revalidate window (10s)

- **Simple cache:** HIT 1.9 ms, MISS 1.5 s. When the page expired, the next visitor waited the full 1.5 s.
- **Stale-while-revalidate:** expired page is served immediately (STALE, ~1–3 ms), and a re-render runs
  in the background. The next visitor gets the new version (HIT). After the first visit, nobody waited for data.
- Only one background re-render runs at a time (`regenerating`); if it fails, the old page keeps being served.
- **Cost:** the visitor who triggers the refresh sees the old version once.
- **Bug I hit:** the route set a header but never called `res.send`, so requests hung forever
  (curl waited ~4 hours, status 000). Express doesn't end a request on its own.
- **Compared:** SSR fresh but slow every time; SSG fast but stale until rebuild; ISR fast, and at most
  about one revalidate window plus one visit out of date.