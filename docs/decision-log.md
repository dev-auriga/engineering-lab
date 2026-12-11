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

## 2026-11-21: Turborepo

Turborepo 
  - reads which package depends on which (from the package.json files)
  - decides: what must run first, what can run in parallel, and whether the result is already cached
  - decides `already cached` by hashing the inputs (the package’s files, its dependencies’ hashes, and config). If the hash matches a previous run, it replays the old result instead of running the task again.
- Turbo runs a task only in packages that have a script with that name
- turbo.json description:
  - ^typecheck: the ^ means “run this same task in the packages I depend on first.” So feature-items waits for contracts.
  - outputs: tells turbo which files a task produces, so on a cache hit it can restore them. Without it, a cached build would skip the work but leave you with no dist/ folder.
  - dev: a dev server never finishes and must never be cached, so cache: false and persistent: true.
  - The key is tasks. Older tutorials show pipeline, which is the old version.


## 2026-11-21 · Turborepo: what re-ran after each edit

| What I edited (comment only) | My prediction | What re-ran | Why |
|---|---|---|---|
| nothing (run twice) | all cached | 4 of 4 cached (115 ms vs 3.2 s the first time) | inputs unchanged, so the hashes matched |
| `apps/mock-api/src/server.ts` | `mock-api` and `csr-vite` | **`mock-api` only** | nothing imports `mock-api`; `csr-vite` calls it over HTTP at runtime, and turbo only sees build-time dependencies in `package.json` |
| `packages/contracts/src/index.ts` | all 4 | all 4 | `feature-items` and `mock-api` depend on `contracts`, `csr-vite` through `feature-items`; a comment still changes the hash because turbo hashes file contents |
| `packages/config-tsconfig/base.json` | all 4 | all 4 | the config package is a dependency of every package |
| canary: `const x: number = "a";` in `csr-vite`'s `App.tsx` | `csr-vite` fails| `csr-vite` re-ran, but failed | Proves the `tsconfig.app.json` fix. Before it, this check passed while checking nothing. Also showed the template’s stricter rules (`noUnusedLocals`)|
| canary: a type error in `contracts` | `contracts` re-ran| `contracts` re-ran, but failed | `contracts` failed first; `feature-items`, `mock-api` and `csr-vite` never ran, because they wait on `contracts’` typecheck|

## 2026-11-21 · Pin TypeScript to 6.0.x (8a)

**Problem**
- `typescript-eslint` (latest 8.73.0) declares peer `typescript >=4.8.4 <6.1.0`, so it doesn't support TypeScript 7.
- TypeScript 7 doesn't expose the programmatic compiler API that `typescript-eslint` relies on (per the `typescript-eslint issue #12518`).
- The workspace had two copies, so packages were checked by two different compilers.

| Package | Who uses it | Before | After |
| --- | --- | --- | --- |
| Root (`engineering-lab`) | contracts, mock-api, feature-items (found by walking up the folder tree) | `7.0.2` | `6.0.3` |
| `@lab/csr-vite` | Vite template, typescript-eslint | `6.0.3` | `6.0.3` |
| Copies in workspace | n/a | 2 | 1 |


one version, 6.0.3 (`pnpm why -r typescript` shows a single line). Pinned with `~6.0.3` at the root and in csr-vite.

**Decision:** pin `typescript@~6.0.3` at the root and in `@lab/csr-vite`.

**Prediction vs result:** I predicted all cache misses because the dependencies changed. Result: 4 of 4 missed, as predicted. `csr-vite` also missed even though its own version didn't change, so root dependencies seem to be part of the hash. A root dependency change invalidates everything

**Gave up:** TypeScript 7's faster native compiler.
**Revisit when:** typescript-eslint's peer range includes 7. Check with `pnpm view typescript-eslint peerDependencies`.

Last checked 2026-12-10: peer range unchanged (`<6.1.0`); TypeScript latest 7.0.2, 7.1 at release candidate.
Re-check around 2027-01-10 (or when 7.1 goes stable).


## 2026-11-21: Cache experiments (lint)

| Change | My prediction | Actual | Why |
| --- | --- | --- | --- |
| Add `no-console` to config-eslint (with `^lint`) | all 3 re-run | all 3 re-ran | I was right |
| Revert the rule | hit | hit, same hash `6f14a9c102eb1931` | cache is addressed by content |
| Remove `^lint` from turbo.json | miss | miss | task definition changed |
| Add `no-console` again (with `{}`) | re-run | **hit, same hash `35ee50b973cb67e6`: stale** | I assumed Turbo knows the config changed; it only sees declared inputs |
| Same, run ESLint directly | - | warning appears at server.ts:52 | proves the cached result was wrong |
| Add `inputs` (rule present) | miss | miss, `no-console` warning appears again | turbo.json changed AND a new input was added; this run alone doesn't prove the input works |
| Remove rule | miss | miss (hash `5b6b…`) | only config-eslint/index.js changed → Turbo sees it → **this proves the input works** |
| Run again | hit | hit (hash `5b6b…`) | run 2 stored the result for exactly this state |

**Lesson:** a cache hit is only trustworthy if every file that can change the result is
an input. When a config lives in another package, I must declare it, or let `dependsOn`
carry it (and know that is what is doing the work).

## Decision: how lint sees the shared config
**Chosen:** explicit `inputs` (option B), not `^lint`.
**Why:** lint doesn't need other packages' lint to finish first (no type-aware rules);
it only needs to re-run when the shared config changes. `inputs` says exactly that.
**Rejected:** `^lint`. It also worked, but it hides the real reason and forces ordering.
**Revisit when:** I add type-aware rules. Then lint does depend on other packages' types.
**Open question:** the same gap may exist for `typecheck` and `base.json`. Test it.


## 2026-11-21: Does typecheck have the same stale-cache gap?

| Step | Result | Why |
| --- | --- | --- |
| Run on unchanged repo | all hit | nothing changed |
| Add `noUnusedLocals` to base.json | all 4 miss | `^typecheck` carries the config change |
| Run again | all 4 hit | the previous run stored this state |

**Conclusion:** no gap for typecheck. The shared config is reached through `^typecheck`.
I only know that this works from the experiment, not from the docs.
**Decision on `noUnusedLocals`:** (keep or revert, and your reason)


## 2026-11-28: How lint sees the shared config (`inputs` vs `^lint`)

**Tested:** changed a comment in `feature-items/src/ItemsPage.tsx`, ran `pnpm lint`.
| Setup | feature-items | csr-vite (depends on feature-items) |
| --- | --- | --- |
| `^lint` | miss | miss |
| `inputs` | miss | hit |


**Chosen:** `inputs` listing `config-eslint/index.js` and `package.json`.

**Why:** lint results don't depend on other packages' lint, so `^lint` only caused wasted re-runs.
It also hid the real reason (the shared config) behind a side effect.

**How `^lint` worked:** it runs dependencies' lint first, so their fingerprints become part of mine.

**Cost of `inputs`:** I must remember to list any new file I add to `config-eslint`.
Symptom if I forget: a stale cache hit after a config change. Fix: a glob like `config-eslint/*.js`.

**Revisit when:** I add type-aware rules, where lint does depend on other packages' types.

### Question
`lint` in each package depends on the shared rules in `packages/config-eslint`.
How should Turborepo's cache know when that config changes: `dependsOn: ["^lint"]` or `inputs`?

### Setup
Dependency arrows: `contracts` ← `feature-items` ← `csr-vite`; `contracts` ← `mock-api`.

- **`^lint`:** run lint in the packages I depend on first. Their fingerprints become part of mine,
  so a change flows **downstream only** (to packages that depend on the edited one).
- **`inputs`:** a package re-lints only for its own files plus the files I list.

```json
"lint": {
  "inputs": [
    "$TURBO_DEFAULT$",
    "$TURBO_ROOT$/packages/config-eslint/index.js",
    "$TURBO_ROOT$/packages/config-eslint/package.json"
  ]
}
```

### Results
For each row I edited a comment in the package, ran `pnpm lint`, and ran it again to confirm.

| Edit in | `^lint` predicted | `^lint` actual | `inputs` predicted | `inputs` actual |
| --- | --- | --- | --- | --- |
| `contracts` | `contracts` only ✘ | `contracts`, `feature-items`, `csr-vite`, `mock-api` | `contracts` only ✔ | `contracts` only |
| `feature-items` |  `feature-items`, `csr-vite` ✔ | `feature-items`, `csr-vite` |  `feature-items`, `csr-vite` ✘  | `feature-items` only |
| `csr-vite` | `csr-vite` only ✔ | `csr-vite` only | `csr-vite` only ✔ | `csr-vite` only |
| `mock-api` | `mock-api` only ✔ | `mock-api` only | `mock-api` only ✔ | `mock-api` only |
| `config-eslint/index.js` | all miss ✔ | all four | all miss ✔ | all four |

Second runs after each edit were all cache hits (`FULL TURBO`), so the new results were stored correctly.

**Score:** 8 of 10 predictions right. The miss were
- `contracts` under `^lint`: I predicted only
  `contracts` would re-lint, but `feature-items`, `csr-vite` and `mock-api` all depend on it,
- `feature-items` under `input`: I predicted only
  `feature-items`, `csr-vite` would re-lint, but `feature-items` as the pre-defined lint dependency (in input) didn't changed 
so all four re-ran. `^lint` costs more the further upstream the edit is.

### Earlier finding (same day)
With `lint: {}` and no `inputs`, editing the shared config gave a **stale cache hit**
(same hash, old result), while running ESLint directly showed the new warning.

### Decision
**`inputs`.**

**Why:** lint results don't depend on other packages' lint, so `^lint` only adds re-runs.
`inputs` states the one real dependency (the shared config) where I can see it.

**Cost:** any new shared-config file must be added to `inputs`, or a stale hit hides the change.
**Revisit when:** I add type-aware rules, where lint does depend on other packages' types.

## 2026-11-30 & 2026-12-04: CI with GitHub Actions

### What it does
On every push to `main` and every pull request, a clean Ubuntu machine runs:
install (`--frozen-lockfile`), `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
Workflow: `.github/workflows/ci.yml`. Actions used: `checkout@v6`, `pnpm/action-setup@v6`,
`setup-node@v6`. The versions were chosen from partly out-of-date sources and worked first time.
The repo is public, with no tracked secrets (`git ls-files | grep -iE "env|secret|key"` was empty).
The branch was renamed `master` → `main`.

### First run failed: missing `.nvmrc`
**Error:** `The specified node version file ... .nvmrc does not exist`.
**Cause:** the file was never committed (it didn't exist in the repo). My laptop used Node 22.22.2
without any file saying so.
**Fix:** created `.nvmrc` containing `22`, committed, pushed → CI went green.
**Reason for `22`:** same major version as my laptop. A major pin means I don't edit the file
for every patch release; an exact pin (`22.22.2`) would be more reproducible.
**Lesson:** this is what a clean machine is for. It found something that my laptop hid.

### Break test 1: lint gate
**Prediction:** lint fails before typecheck, because `pnpm lint` is first in the file. ✔
**Added:** `const x: number = "a";` in `packages/contracts/src/index.ts`.
**CI showed:** `lint` failed on `@typescript-eslint/no-unused-vars` for `x` (3:7).
`Tasks: 1 successful, 4 total`, `Failed: @lab/contracts#lint`. CI stopped at the first red step,
so typecheck, test and build never ran.
**What it proves:** the lint gate can fail. **What it doesn't prove:** the typecheck gate.
ESLint did not report the type error. It reported a side effect (an unused variable).
**Lesson:** a canary must fail for the reason I planted it.

### Break test 2: typecheck gate
**Added:** `export const x: number = "a";` in `packages/contracts/src/index.ts` (exported, so lint has nothing to say).
**Prediction:** lint passes, typecheck fails, test and build don't run. (confirm or correct: ...)
**CI showed:** run #7 failed (17s). The failed step was: ... (open run #7 and fill in).
**Fix:** reverted both test commits. Run #8 passed (24s).
**Merged:** PR #2 merged into `main`; run #9 passed on `main` (25s).
**What it proves:** both gates, lint and typecheck, can turn CI red for the right reason.

### Open decisions (not made yet)
1. **Lint warnings** don't fail CI (exit code 0). Options: `eslint . --max-warnings 0`, or make the hooks rule an error.
2. **Require CI before merging.** CI runs on pull requests, but nothing stops a direct push to `main`
   or a merge with a red check. Option: GitHub branch protection (Settings → Branches).
3. **`packages/_scratch`:** keep or delete (carried over from the Turborepo step).
4. **csr-vite cleanup:** remove devDependencies that `config-eslint` now provides, and decide whether
   `csr-vite` should extend the shared tsconfig.

### CSR-Vite App Bundle size (2026-12-11)
`@lab/csr-vite:build: dist/assets/index-CoE2VT8J.js   305.68 kB │ gzip: 92.94 kB`