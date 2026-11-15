# Decision log

## 2026-11-11 · Shared tsconfig variants
- **What:** created `config-tsconfig` with `base.json`, `node.json`, `react.json`.
- **Why:** strict rules live in one place, and each package opts in with `extends`.
- **Alternative rejected:** copying a tsconfig into every package, because the rules would drift apart.
- **Surprised me:** `console` was a type error until I used the Node variant.

## 2026-11-11 · Contracts: explain-back
1. What `z.infer` gives me, and why not hand-write the type:
`z.infer` helps me in exact type conversion for the zod object to typescript typed object without missing or adding any fields which can be possible when hand-write the type
2. Why `ItemsQuerySchema` uses `coerce`:
I'm not sure but I think `corece` is used for type-conversion/type-coercion of the values before validation
3. Prediction for `ItemSchema.safeParse({ id: 1.5, title: "x" }).success`:
   - Actual (after running it):
   - Rule that caused it:
it'll fail as the `id` has the type for `int`

 /home/auriga/Auriga/learning/engineering-lab/packages/contracts

 ✓ src/index.test.ts (8 tests) 40ms
   ✓ ItemSchema (4)
     ✓ should validate a valid item 11ms
     ✓ rejects a text id 1ms
     ✓ rejects a missing title 1ms
     ✓ scratch: what happens with 1.5? 15ms
   ✓ ItemsResponseSchema (1)
     ✓ rejects a response containing a bad item 3ms
   ✓ ItemsQuerySchema (3)
     ✓ turns text numbers into numbers 1ms
     ✓ fills in defaults 1ms
     ✓ rejects a huge count 0ms

  Snapshots  1 written
 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  13:16:55
   Duration  498ms (import 46%, transform 33%, tests 15%, worker 5%)

follow-up
1. valid as both 1 and 1.5 are positive numbers
2. the number check will fail for empty value, as z.number() rejects any value other than number (even though the value is stringified version of number)
3. didn't understood the requirement


## 2026-11-15 · Contracts: what I learned
- **Types vs schemas:** TypeScript `number` can't tell 1 from 1.5. The `int` rule exists only in the schema and only runs at runtime.
- **Coerce order:** convert first, then check the rules. `Number("")` is 0, so a blank `delay` becomes 0 (passes `min(0)`) and a blank `count` becomes 0 (fails `min(1)`).
- **Decision:** a blank `delay` stays accepted as 0, because it's a dev-only knob, and a test pins it. Alternative rejected for now: treat blank as missing with `z.preprocess`.
- **Mistake I caught:** my tests used `title` but the schema field is `name`, so a test failed for the wrong reason. Read the whole output, not just pass or fail.