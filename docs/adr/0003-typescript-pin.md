# 0003: Pin TypeScript to 6.0.x

Status: Accepted (temporary)
Date: 2026-11-21

## Context
- I lint with `typescript-eslint`. When I checked, its latest version (8.73.0) supported
  TypeScript `>=4.8.4 <6.1.0`, so it did not support TypeScript 7.
- TypeScript 7 doesn't expose the programmatic compiler API that `typescript-eslint` relies on
  (per typescript-eslint issue #12518).
- My workspace had two TypeScript versions by accident: 7.0.2 at the root and 6.0.3 in
  `@lab/csr-vite` (from the Vite template). Some packages were checked by one compiler and
  some by the other.

## Decision
Pin `typescript@~6.0.3` at the root and in `@lab/csr-vite`, so the workspace has one version.
`pnpm why -r typescript` now shows a single line.

## Alternatives considered
- **Stay on TypeScript 7:** not chosen. `typescript-eslint` doesn't support it, so linting would
  likely break. (I didn't test this.)
- **Keep both versions on purpose (7 for typecheck, 6 for ESLint):** not chosen. That is the
  accidental setup I already had, and two compilers can disagree about the same code.
- **Switch to a linter that doesn't need the TypeScript compiler API:** not evaluated. It would
  mean replacing the shared ESLint config I just built.

## Consequences
**Good**
- One compiler everywhere, and ESLint runs on a version it supports.
- One version to upgrade later.

**Costs / risks**
- No speed gains from TypeScript 7's native compiler.
- The pin can quietly go stale if I forget to revisit it.
- Changing a root dependency invalidated every Turborepo cache entry (4 of 4 typecheck tasks
  missed, even `csr-vite`, which had not changed).

## Revisit when
- `typescript-eslint`'s peer range includes TypeScript 7. Check with
  `pnpm view typescript-eslint peerDependencies`.

Last checked 2026-12-10: peer range unchanged (`<6.1.0`); TypeScript latest 7.0.2, 7.1 at release candidate.
Re-check around 2027-01-10 (or when 7.1 goes stable).