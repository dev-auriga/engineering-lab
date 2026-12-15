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