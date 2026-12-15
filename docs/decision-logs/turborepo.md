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