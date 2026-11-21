# Decision log

## 2026-11-11 · Shared tsconfig variants
- **What:** created `config-tsconfig` with `base.json`, `node.json`, `react.json`.
- **Why:** strict rules live in one place, and each package opts in with `extends`.
- **Alternative rejected:** copying a tsconfig into every package, because the rules would drift apart.
- **Surprised me:** `console` was a type error until I used the Node variant.

## 2026-11-11 · Contracts: explain-back
1. What `z.infer` gives me, and why not hand-write the type:
`z.infer` helps me in exact type conversion for the zod object to typescript typed object without missing or adding any fields which can be possible when hand-write the type
2. Why `ItemsQuerySchema` uses `coerce`:
I'm not sure but I think `corece` is used for type-conversion/type-coercion of the values before validation
3. Prediction for `ItemSchema.safeParse({ id: 1.5, title: "x" }).success`:
   - Actual (after running it):
   - Rule that caused it:
it'll fail as the `id` has the type for `int`

 /home/auriga/Auriga/learning/engineering-lab/packages/contracts

 ✓ src/index.test.ts (8 tests) 40ms
   ✓ ItemSchema (4)
     ✓ should validate a valid item 11ms
     ✓ rejects a text id 1ms
     ✓ rejects a missing title 1ms
     ✓ scratch: what happens with 1.5? 15ms
   ✓ ItemsResponseSchema (1)
     ✓ rejects a response containing a bad item 3ms
   ✓ ItemsQuerySchema (3)
     ✓ turns text numbers into numbers 1ms
     ✓ fills in defaults 1ms
     ✓ rejects a huge count 0ms

  Snapshots  1 written
 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  13:16:55
   Duration  498ms (import 46%, transform 33%, tests 15%, worker 5%)

follow-up
1. valid as both 1 and 1.5 are positive numbers
2. the number check will fail for empty value, as z.number() rejects any value other than number (even though the value is stringified version of number)
3. didn't understood the requirement

## parse vs safeParse
- **parse** → guard. Returns the data, or **throws**. Use when bad input means a bug (my own response, test data).
- **safeParse** → informer. Returns `{ success, data }` or `{ success: false, error }`, never throws. Use when bad input is normal (requests from outside).
- **Rule:** is bad input a bug here, or a normal thing?
- **In mock-api:** query → `safeParse` → 400. My own response → `parse`, so a failure means *my* bug.
- **Gotcha I hit:** `safeParse(...).delay` doesn't exist. The values live under `.data`.


## 2026-11-15 · Contracts: what I learned
- **Types vs schemas:** TypeScript `number` can't tell 1 from 1.5. The `int` rule exists only in the schema and only runs at runtime.
- **Coerce order:** convert first, then check the rules. `Number("")` is 0, so a blank `delay` becomes 0 (passes `min(0)`) and a blank `count` becomes 0 (fails `min(1)`).
- **Decision:** a blank `delay` stays accepted as 0, because it's a dev-only knob, and a test pins it. Alternative rejected for now: treat blank as missing with `z.preprocess`.
- **Mistake I caught:** my tests used `title` but the schema field is `name`, so a test failed for the wrong reason. Read the whole output, not just pass or fail.

## 2026-11-16 · Why `/bump` is a POST, not a GET

- **Decision:** `POST /bump` increments the in-memory `version`.
- **Why:** `GET` promises the request is *safe*: it only reads, so anyone may call it any number of times, or not at all. `/bump` changes server state, so it can't make that promise.
- **What would go wrong as a GET:**
  - extra bumps from callers that fire GETs by themselves (prefetching, crawlers, link previews) or retry them;
  - skipped bumps if a cache replays a stored answer and the request never reaches the server.
- **Not the reason:** having a body. `/bump` sends none. The method says what the request *means*.
- **Alternative rejected:** `PUT /version` with a number. The client would have to know the current value first, and "add one" is an action, which fits POST.
- **Mistake I made:** (fill in after the checks: what did `version++` return, and why?)


## 2026-11-17 · CORS & Origins
- **Why a specific origin instead of ***: `*` is acceptable in a lab, but a specific origin is the better habit, and * can’t be used together with cookies, which matters when you add auth in Q3.
- **Rejected alternative**: Vite’s dev proxy makes requests same-origin and hides CORS entirely, but only in dev. Real deployments still face it.
- **Heads-up**: a browser POST with a JSON body or custom headers triggers an OPTIONS “preflight” first. Your page only does GET for now, so it doesn’t matter yet.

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

