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