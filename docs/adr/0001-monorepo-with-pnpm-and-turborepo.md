# 0001: Monorepo with pnpm workspaces and Turborepo

Status: Accepted
Date: 2026-12-04

## Context
`engineering-lab` is where I learn frontend, API integration, backend and, later, AI integration.
The pieces depend on each other. The clearest case is `contracts` (the zod schemas):
`mock-api` and the React packages all import it.
- In separate repos, changing a schema would mean publishing a new `contracts` version,
  then updating every consumer, before anything could use it.
- In one repo, it is one commit, and every consumer sees it straight away.

## Decision
Use **pnpm workspaces** for linking and installing, and **Turborepo** for running and caching tasks.

**pnpm workspaces**
- Local packages are linked by symlink (`workspace:*`), so there's no publishing step.
- Installs are strict: a package can't use a dependency it didn't declare.

**Turborepo**
- Runs `lint`, `typecheck`, `test` and `build` across packages in dependency order.
- Caches results, so unchanged work is skipped.

## Alternatives considered
- **Separate repos:** not chosen. Every shared change would need publishing and version bumps,
  and `contracts` changes constantly right now. They would suit independent services, which
  this lab doesn't have yet.
- **Nx:** not chosen. It is another monorepo tool that does more (code generators, a dependency
  graph viewer, plugins) but has more concepts and configuration. I only need task running
  and caching.
- **pnpm workspaces without Turborepo:** not chosen. It works, but there is no cache.
  My own measurements: a typecheck run took about 5.4 s on a cache miss and 28 ms on a hit.

## Consequences
**Good**
- One change in `contracts` reaches every consumer immediately.
- Unchanged work is skipped (5.4 s → 28 ms on typecheck).
- One CI workflow and one lockfile for everything.

**Costs / risks**
- Versions can drift. The root had TypeScript 7 while `csr-vite` had 6, so there were
  two copies until I pinned both.
- The cache can serve stale results. With `lint: {}` and no `inputs`, a change to the shared
  ESLint config produced a stale hit.
- There's a learning curve: Turborepo's task graph and cache rules are another thing to learn.

## Revisit when
- A project (for example ISP) needs its own release cycle, so it should leave this repo.
- More than one person works here and needs separate permissions or schedules.
- CI takes longer than 10 minutes (my number; change it if you disagree).