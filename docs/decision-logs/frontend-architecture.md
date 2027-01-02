## 2027-01-02 · Frontend architecture, part 1: the starting map

**Dependencies (app code only):**
csr-vite → feature-items · next-lab / ssr-lab → feature-items, contracts · feature-items → contracts · mock-api → contracts.
One direction, no cycles. Only two layers: a feature and the contracts.

**`ItemsPage.tsx` does 11 jobs:**: builds the URL, fetches, validates, tracks loading/error/success,
handles errors, skips fetching when given `initialData`, renders, holds click state, places `Counter`,
styles, records a performance mark. Only a few are about showing items.

**Problem:** a second feature (`orders`) would have to copy the fetching code, because it lives inside a component.
**Next:** move data access into its own package that any feature can import.

### Data access in its own package (`@lab/api-client`)
- `getItems({ baseUrl, count, delay, signal })`: URL, fetch, status check, schema validation.
  No React, so any feature, app or server code can use it.
- Failures are typed: `ApiError` with `kind` = `http` | `invalid` | `network`.
- `ItemsPage` now calls it, and cancels the request in the effect cleanup (`AbortController`),
  so a late answer can't overwrite newer state. The old code had no such protection.
- **Config drift caught:** csr-vite's template tsconfig has `erasableSyntaxOnly`; it rejected
  `public readonly` constructor fields in api-client (syntax that generates JS, so type-stripping tools
  can't run it). Fix: plain field + assignment, and `erasableSyntaxOnly: true` in the shared `base.json`,
  so each package's own typecheck enforces it.
- Bundle 93.01 → 93.15 kB: moving code into a package doesn't change what the browser downloads.
  Predicted "about the same" ✔.

- **next-lab uses api-client** in all four pages; the API address lives in one place
  (`src/lib/api.ts`, `API_BASE_URL` env var with a localhost default).
  Route table unchanged: Next decides ○/ƒ/◐ from the kind of data access, not where the fetch is written.
  Predicted ✔.

- **ssr-lab uses api-client** in all four places (`/items`, ISR, streaming, `prerender.ts`).
  Before: three different failure behaviours (502 with zod issues, a 500 from `parse`, a rejected promise in the stream).
  Now one failure type, `ApiError`.
- `/items` maps `ApiError` to **502 Bad Gateway** ("the service behind me failed"), other errors are re-thrown as bugs.
  With mock-api stopped: `502 … (network)`. Predicted ✔.
- "Connection refused" (nothing listening) ≠ 502 (my server answered; the one behind it failed).
- Open: ISR and streaming routes don't map `ApiError` to a friendly response yet.