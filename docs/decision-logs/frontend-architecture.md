## 2027-01-02 · Frontend architecture, part 1: the starting map

**Dependencies (app code only):**
csr-vite → feature-items · next-lab / ssr-lab → feature-items, contracts · feature-items → contracts · mock-api → contracts.
One direction, no cycles. Only two layers: a feature and the contracts.

**`ItemsPage.tsx` does 11 jobs:**: builds the URL, fetches, validates, tracks loading/error/success,
handles errors, skips fetching when given `initialData`, renders, holds click state, places `Counter`,
styles, records a performance mark. Only a few are about showing items.

**Problem:** a second feature (`orders`) would have to copy the fetching code, because it lives inside a component.
**Next:** move data access into its own package that any feature can import.