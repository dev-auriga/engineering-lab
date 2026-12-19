import { hydrateRoot } from "react-dom/client";
import { App } from "./App";
declare global {
  interface Window { __INITIAL__: { value: number } }
}
hydrateRoot(document.getElementById("root")!, <App value={window.__INITIAL__.value} />);