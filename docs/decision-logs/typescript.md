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
