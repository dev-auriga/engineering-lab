## 2026-11-11 · Shared tsconfig variants
- **What:** created `config-tsconfig` with `base.json`, `node.json`, `react.json`.
- **Why:** strict rules live in one place, and each package opts in with `extends`.
- **Alternative rejected:** copying a tsconfig into every package, because the rules would drift apart.
- **Surprised me:** `console` was a type error until I used the Node variant.