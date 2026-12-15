## 2026-11-17 · CORS & Origins
- **Why a specific origin instead of ***: `*` is acceptable in a lab, but a specific origin is the better habit, and * can’t be used together with cookies, which matters when you add auth in Q3.
- **Rejected alternative**: Vite’s dev proxy makes requests same-origin and hides CORS entirely, but only in dev. Real deployments still face it.
- **Heads-up**: a browser POST with a JSON body or custom headers triggers an OPTIONS “preflight” first. Your page only does GET for now, so it doesn’t matter yet.