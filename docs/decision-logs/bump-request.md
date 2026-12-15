## 2026-11-16 · Why `/bump` is a POST, not a GET

- **Decision:** `POST /bump` increments the in-memory `version`.
- **Why:** `GET` promises the request is *safe*: it only reads, so anyone may call it any number of times, or not at all. `/bump` changes server state, so it can't make that promise.
- **What would go wrong as a GET:**
  - extra bumps from callers that fire GETs by themselves (prefetching, crawlers, link previews) or retry them;
  - skipped bumps if a cache replays a stored answer and the request never reaches the server.
- **Not the reason:** having a body. `/bump` sends none. The method says what the request *means*.
- **Alternative rejected:** `PUT /version` with a number. The client would have to know the current value first, and "add one" is an action, which fits POST.
- **Mistake I made:** (fill in after the checks: what did `version++` return, and why?)