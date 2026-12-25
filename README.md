# engineering-lab

My learning lab for growing from front-end engineer to front-end focused full-stack engineer.
One monorepo, one stack (TypeScript, React, Node), built up step by step,
with every decision and measurement written down.

This is personal learning work for my Auriga L&D goals, not production code.

## Goals

| Quarter | Focus | Status |
| --- | --- | --- |
| Q1 | Reusability in React, backend fundamentals | Done |
| Q2 | Frontend architecture, rendering strategies, design patterns | In progress |
| Q3 | Backend integration with NestJS (replace `mock-api` with a real backend and database) | Planned |
| Q4 | AI integration | Planned |

**Q2 path:** CSR baseline → manual SSR → SSG / ISR → streaming → rebuild in Next.js →
frontend architecture → design patterns → capstone design doc.

## How I work here

- **Predict, then run.** I write down what I expect before every experiment, then compare.
- **Measure, don't guess.** Production builds, throttled, 5 runs, medians.
- **Write it down.** Short notes in the decision log; big, hard-to-undo choices as ADRs.

## Repo layout

```
apps/
  mock-api/        Express API with a configurable delay (port 4000)
  csr-vite/        Client-side rendered app (dev 5173, preview 4173)
  ssr-lab/         Manual server-side rendering with Express + Vite (port 3001)
packages/
  contracts/       Zod schemas shared by the API and the UI
  feature-items/   The ItemsPage feature (React)
  config-tsconfig/ Shared TypeScript configs
  config-eslint/   Shared ESLint configs (base, react)
docs/
  decision-log.md  What I tried, what happened, what I learned
  adr/             Architecture decision records
```

## Stack

pnpm workspaces · Turborepo · TypeScript · React 19 · Vite · Express 5 · Zod · Vitest ·
ESLint (typescript-eslint, react-hooks) · GitHub Actions

## Getting started

Needs Node 22 (see `.nvmrc`) and pnpm (version pinned in `package.json`).

```bash
pnpm install
pnpm --filter @lab/mock-api dev     # API on http://localhost:4000
pnpm --filter @lab/csr-vite dev     # CSR app on http://localhost:5173
```

## Checks

These run in CI on every push to `main` and every pull request:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Decisions

- [ADR 0001: Monorepo with pnpm workspaces and Turborepo](docs/adr/0001-monorepo-with-pnpm-and-turborepo.md)
- [ADR 0002: NestJS for the backend](docs/adr/0002-nestjs-over-django.md)
- [ADR 0003: Pin TypeScript to 6.0.x](docs/adr/0003-typescript-pin.md)
- [Decision log](docs/decision-log.md)