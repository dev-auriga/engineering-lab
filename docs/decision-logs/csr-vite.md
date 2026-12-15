## 2026-11-18 · feature-items + csr-vite baseline

### Peer dependency
- What `peerDependencies: react` means, and what breaks without it:

### safeParse in the browser
- Why `safeParse`, not `parse`, for the response from the server:

### CORS
- What it is, in my words:
- Why a specific origin instead of `*`:
- Alternative rejected (Vite dev proxy) and why:

### CSR baseline observations
| | count=50 | count=2000 |
|---|---|---|
| `/items` response size | 1.9kB| 70.1kB|
| `/items` response time | 18ms| 31ms|
| `<li>` elements in the DOM | 50 li items| 2000 li items|
| Button Click interaction time | INP: 32ms| INP: 578ms|
| Button click interaction time (with 4x CPU slowdown) | INP: 78ms| INP: 1834ms|
| Counter click interaction time | INP: 24ms| INP: 37ms|
| Counter click interaction time (with 4x CPU slowdown) | INP: 24ms| INP: 32ms|
| View Source shows | an empty <div id="root"> and a script tag| an empty <div id="root"> and a script tag|

From the table
- the click cost no longer depends on list size;
- throttling only multiplies compute-bound work;
- the noise floor is about ±10 ms;
- the original design fails INP at 2000 rows even on a fast machine.


`@lab/csr-vite:build: dist/assets/index-CoE2VT8J.js   305.68 kB │ gzip: 92.94 kB`

## 2026-12-11 · CSR baseline on a production build (Week 1)

**Setup:** production build (`vite build` + `vite preview`, port 4173), Chrome Guest window (no extensions),
Slow 4G, CPU 4x slowdown, cache disabled, `count=50`, `delay=1500`.
JS bundle: 305.7 kB raw, **92.9 kB gzip**.
Measured with the Performance panel (LCP) and `performance.mark("items-rendered")` read in the console.

**What happens when the page loads**
- View Source shows an empty `<div id="root">`.
- Order: HTML → JS bundle → JS runs → `/items` request starts. The data can't be requested before the JS has run.
- What the user sees: a blank page, then the heading and "Loading...", then the list.

**Readings (5 runs, seconds)**
| Run | LCP | items-rendered |
| --- | --- | --- |
| 1 | 3.59 | 3.57 |
| 2 | 3.55 | 3.53 |
| 3 | 3.53 | 3.51 |
| 4 | 3.51 | 3.48 |
| 5 | 3.64 | 3.61 |
| **Median** | **3.55** | **3.53** |

Spread is about 0.13 s for both, so the numbers are stable. TTFB was 5 ms (local server).
FCP was about 1.92 s (one reading): the first paint is the heading "Items".

**Predictions vs result**
- *"Data will be the slowest part"*: half right. The data wait was about 1.6 s (the 1.5 s delay plus the request),
  but it took about 1.9 s just to get to the point of asking for it (HTML, then JS download and run, under throttling).
- *"The user sees a loading or empty page"*: right, and it happens in two stages (blank, then loading).
- *"Production click will be faster than dev"*: not measured yet.

**What I learned**
- LCP changes while the page loads. My practice run showed 1.92 s (the heading), but the final LCP was about 3.5 s,
  when the list arrived. Read LCP at the end of the load, not the first number that shows up.
- FCP and LCP are about 1.6 s apart. That gap is the data wait, and it's what SSR should remove.
- A browser extension (`inject.js`) was wrapping `fetch` in my normal window, so I measure in a Guest window.
- The Network tab's Time column is total request time, not TTFB.
- `react-hooks/exhaustive-deps` caught a real bug: `delay` was missing from the `useEffect` dependency array.

**Not measured yet:** INP (click speed) on the production build; FCP over several runs.

**INP (click speed):** 35 ms on the production build (50 items, the "Clicked N times" button that re-renders the list,
CPU 4x). Good (under 200 ms). Not directly comparable with my earlier dev-server numbers (different button, 2000 rows).

**Time until the first working button:** about 1.9 s, the same as FCP. In CSR the button appears when the JavaScript
runs, and it works immediately because React created it. SSR will break this: the button will show earlier but
won't respond until hydration finishes.