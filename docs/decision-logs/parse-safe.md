## parse vs safeParse
- **parse** → guard. Returns the data, or **throws**. Use when bad input means a bug (my own response, test data).
- **safeParse** → informer. Returns `{ success, data }` or `{ success: false, error }`, never throws. Use when bad input is normal (requests from outside).
- **Rule:** is bad input a bug here, or a normal thing?
- **In mock-api:** query → `safeParse` → 400. My own response → `parse`, so a failure means *my* bug.
- **Gotcha I hit:** `safeParse(...).delay` doesn't exist. The values live under `.data`.