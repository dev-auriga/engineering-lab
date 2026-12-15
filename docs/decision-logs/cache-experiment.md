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
