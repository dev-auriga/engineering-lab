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